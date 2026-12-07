-- ============================================================================
-- PARAPATGO! - Migration: Alur Persetujuan Pesanan Admin & Pembayaran Otomatis
-- Jalankan script ini di Supabase SQL Editor pada project PARAPATGO! Anda.
-- Aman dijalankan berulang kali (idempotent).
-- ============================================================================

-- 1. Pastikan fungsi helper admin tersedia
CREATE OR REPLACE FUNCTION public.is_parapatgo_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    EXISTS (
      SELECT 1
      FROM public.profiles
      WHERE id = auth.uid()
        AND lower(coalesce(role, '')) = 'admin'
    )
    OR lower(coalesce(auth.jwt() ->> 'email', '')) = 'admin@parapatgo.id';
$$;

GRANT EXECUTE ON FUNCTION public.is_parapatgo_admin() TO authenticated;

-- 2. Hapus constraint status lama pada public.booking_requests (jika ada)
DO $$
DECLARE
  v_constraint record;
BEGIN
  FOR v_constraint IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.booking_requests'::regclass
      AND contype = 'c'
      AND (
        pg_get_constraintdef(oid) ILIKE '%status%'
        OR conname IN (
          'booking_requests_status_check',
          'booking_requests_payment_channel_check',
          'booking_requests_payment_status_check'
        )
      )
  LOOP
    EXECUTE format(
      'ALTER TABLE public.booking_requests DROP CONSTRAINT IF EXISTS %I',
      v_constraint.conname
    );
  END LOOP;
END
$$;

-- 3. Tambahkan kolom baru untuk persetujuan admin & pembayaran otomatis
ALTER TABLE public.booking_requests
  ADD COLUMN IF NOT EXISTS payment_method text,
  ADD COLUMN IF NOT EXISTS payment_channel text,
  ADD COLUMN IF NOT EXISTS payment_code text,
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS approved_at timestamptz,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz,
  ADD COLUMN IF NOT EXISTS admin_note text,
  ADD COLUMN IF NOT EXISTS final_total numeric(12, 2);

-- 4. Migrasikan status lama ke status alur baru (jika ada baris eksisting)
UPDATE public.booking_requests
SET status = CASE status
  WHEN 'pending' THEN 'pending_approval'
  WHEN 'confirmed' THEN 'approved_unpaid'
  WHEN 'declined' THEN 'rejected'
  ELSE status
END
WHERE status IN ('pending', 'confirmed', 'declined');

UPDATE public.booking_requests
SET approved_at = coalesce(approved_at, created_at)
WHERE status IN ('approved_unpaid', 'paid')
  AND approved_at IS NULL;

UPDATE public.booking_requests
SET payment_status = 'paid',
    paid_at = coalesce(paid_at, now())
WHERE status = 'paid'
  AND payment_status <> 'paid';

-- 5. Terapkan default & CHECK constraints baru
ALTER TABLE public.booking_requests
  ALTER COLUMN status SET DEFAULT 'pending_approval';

ALTER TABLE public.booking_requests
  ADD CONSTRAINT booking_requests_status_check
    CHECK (status IN (
      'pending_approval',
      'approved_unpaid',
      'paid',
      'rejected',
      'cancelled'
    )),
  ADD CONSTRAINT booking_requests_payment_channel_check
    CHECK (
      payment_channel IS NULL
      OR payment_channel IN ('qris', 'ewallet', 'mbanking')
    ),
  ADD CONSTRAINT booking_requests_payment_status_check
    CHECK (payment_status IN ('unpaid', 'pending_verification', 'paid')),
  ADD CONSTRAINT booking_requests_final_total_check
    CHECK (final_total IS NULL OR final_total >= 0);

-- Index tambahan untuk filter status pembayaran di dashboard admin
CREATE INDEX IF NOT EXISTS booking_requests_payment_status_idx
  ON public.booking_requests (payment_status, created_at DESC);

-- 6. Atur ulang privilege kolom UPDATE pada public.booking_requests
ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.booking_requests TO authenticated;
REVOKE UPDATE ON public.booking_requests FROM PUBLIC, anon, authenticated;
GRANT UPDATE (
  status,
  payment_method,
  payment_channel,
  payment_code,
  payment_status,
  approved_at,
  paid_at,
  admin_note,
  final_total
) ON public.booking_requests TO authenticated;

-- 7. Trigger keamanan agar customer tidak bisa memanipulasi kolom khusus admin
CREATE OR REPLACE FUNCTION public.guard_booking_requests_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF public.is_parapatgo_admin() THEN
    RETURN NEW;
  END IF;

  -- Customer tidak boleh mengubah metadata pesanan, harga, catatan admin, atau timestamp admin
  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.customer_name IS DISTINCT FROM OLD.customer_name
     OR NEW.customer_email IS DISTINCT FROM OLD.customer_email
     OR NEW.customer_phone IS DISTINCT FROM OLD.customer_phone
     OR NEW.kind IS DISTINCT FROM OLD.kind
     OR NEW.item_id IS DISTINCT FROM OLD.item_id
     OR NEW.item_name IS DISTINCT FROM OLD.item_name
     OR NEW.estimate_total IS DISTINCT FROM OLD.estimate_total
     OR NEW.final_total IS DISTINCT FROM OLD.final_total
     OR NEW.details IS DISTINCT FROM OLD.details
     OR NEW.approved_at IS DISTINCT FROM OLD.approved_at
     OR NEW.paid_at IS DISTINCT FROM OLD.paid_at
     OR NEW.admin_note IS DISTINCT FROM OLD.admin_note
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Pelanggan tidak diizinkan mengubah rincian atau persetujuan admin.';
  END IF;

  -- Batalkan pesanan yang masih menunggu persetujuan
  IF OLD.status = 'pending_approval' AND NEW.status = 'cancelled' THEN
    RETURN NEW;
  END IF;

  -- Pilih metode bayar & konfirmasi "Saya Sudah Bayar" hanya saat status = approved_unpaid
  IF OLD.status = 'approved_unpaid'
     AND NEW.status = 'approved_unpaid'
     AND NEW.payment_status IN ('unpaid', 'pending_verification') THEN
    RETURN NEW;
  END IF;

  RAISE EXCEPTION 'Transisi status pesanan tidak diizinkan untuk akun pelanggan.';
END;
$$;

DROP TRIGGER IF EXISTS parapatgo_guard_booking_requests_update ON public.booking_requests;
CREATE TRIGGER parapatgo_guard_booking_requests_update
  BEFORE UPDATE ON public.booking_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_booking_requests_update();

-- 8. Perbarui kebijakan RLS (Row Level Security) pada public.booking_requests
DROP POLICY IF EXISTS booking_requests_read_own_or_admin ON public.booking_requests;
DROP POLICY IF EXISTS booking_requests_create_own_pending ON public.booking_requests;
DROP POLICY IF EXISTS booking_requests_admin_update ON public.booking_requests;
DROP POLICY IF EXISTS booking_requests_customer_cancel_pending ON public.booking_requests;
DROP POLICY IF EXISTS booking_requests_customer_submit_payment ON public.booking_requests;

-- Customer hanya bisa membaca pesanannya sendiri; Admin bisa membaca semua pesanan
CREATE POLICY booking_requests_read_own_or_admin
  ON public.booking_requests
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_parapatgo_admin());

-- Customer membuat pesanan baru dengan status awal pending_approval & payment_status unpaid
CREATE POLICY booking_requests_create_own_pending
  ON public.booking_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND status = 'pending_approval'
    AND payment_status = 'unpaid'
  );

-- Admin (role 'admin' atau email admin@parapatgo.id) bebas mengupdate status, catatan, harga final, & pembayaran
CREATE POLICY booking_requests_admin_update
  ON public.booking_requests
  FOR UPDATE
  TO authenticated
  USING (public.is_parapatgo_admin())
  WITH CHECK (public.is_parapatgo_admin());

-- Customer dapat membatalkan pesanannya sendiri selama masih pending_approval
CREATE POLICY booking_requests_customer_cancel_pending
  ON public.booking_requests
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() AND status = 'pending_approval')
  WITH CHECK (user_id = auth.uid() AND status = 'cancelled');

-- Customer dapat memilih metode pembayaran & konfirmasi sudah bayar saat status = approved_unpaid
CREATE POLICY booking_requests_customer_submit_payment
  ON public.booking_requests
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() AND status = 'approved_unpaid')
  WITH CHECK (
    user_id = auth.uid()
    AND status = 'approved_unpaid'
    AND payment_status IN ('unpaid', 'pending_verification')
    AND payment_channel IN ('qris', 'ewallet', 'mbanking')
    AND nullif(btrim(payment_method), '') IS NOT NULL
    AND nullif(btrim(payment_code), '') IS NOT NULL
  );

-- 9. Aktifkan Supabase Realtime untuk tabel booking_requests (aman jika sudah aktif)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) AND NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'booking_requests'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.booking_requests;
  END IF;
END
$$;

-- 10. Muat ulang schema cache PostgREST
NOTIFY pgrst, 'reload schema';
