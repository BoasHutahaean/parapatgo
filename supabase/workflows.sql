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

CREATE OR REPLACE FUNCTION public.create_parapatgo_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role)
  VALUES (
    NEW.id,
    coalesce(NEW.raw_user_meta_data ->> 'full_name', ''),
    nullif(NEW.raw_user_meta_data ->> 'phone', ''),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_trigger
    WHERE tgname = 'parapatgo_profile_auth_user_created'
      AND tgrelid = 'auth.users'::regclass
      AND NOT tgisinternal
  ) THEN
    EXECUTE $trigger$
      CREATE TRIGGER parapatgo_profile_auth_user_created
        AFTER INSERT ON auth.users
        FOR EACH ROW EXECUTE FUNCTION public.create_parapatgo_profile()
    $trigger$;
  END IF;
END
$$;

ALTER TABLE public.tour_packages
  ADD COLUMN IF NOT EXISTS excluded_items text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS schedule text[] NOT NULL DEFAULT '{}'::text[];

ALTER TABLE public.hotels
  ADD COLUMN IF NOT EXISTS rating numeric;

ALTER TABLE public.destinations
  ADD COLUMN IF NOT EXISTS area_label text,
  ADD COLUMN IF NOT EXISTS contact text;

ALTER TABLE public.culinaries
  ADD COLUMN IF NOT EXISTS contact text,
  ADD COLUMN IF NOT EXISTS operating_hours text,
  ADD COLUMN IF NOT EXISTS menu_items text[] NOT NULL DEFAULT '{}'::text[];

ALTER TABLE public.boats
  ADD COLUMN IF NOT EXISTS boat_type text,
  ADD COLUMN IF NOT EXISTS departure_port text,
  ADD COLUMN IF NOT EXISTS facilities text[] NOT NULL DEFAULT '{}'::text[];

DO $$
DECLARE
  v_catalog_table text;
  v_sequence regclass;
  v_max_id bigint;
BEGIN
  FOREACH v_catalog_table IN ARRAY ARRAY[
    'hotels',
    'destinations',
    'culinaries',
    'boats',
    'tour_packages'
  ]
  LOOP
    v_sequence := pg_get_serial_sequence(
      format('public.%I', v_catalog_table),
      'id'
    )::regclass;

    IF v_sequence IS NOT NULL THEN
      EXECUTE format('SELECT max(id) FROM public.%I', v_catalog_table)
        INTO v_max_id;

      IF v_max_id IS NULL THEN
        PERFORM setval(v_sequence, 1, false);
      ELSE
        PERFORM setval(v_sequence, v_max_id, true);
      END IF;
    END IF;
  END LOOP;
END
$$;

INSERT INTO public.tour_packages (
  title,
  package_type,
  tier_badge,
  duration_label,
  price_per_person,
  highlights,
  included_items,
  excluded_items,
  image_url,
  description,
  schedule
)
SELECT
  seed.title,
  seed.package_type,
  seed.tier_badge,
  seed.duration_label,
  seed.price_per_person,
  seed.highlights,
  seed.included_items,
  seed.excluded_items,
  seed.image_url,
  seed.description,
  seed.schedule
FROM (
  VALUES
    (
      'Paket Hemat Parapat Santai',
      'Paket Hemat',
      'Paket Hemat',
      '2 HARI 1 MALAM',
      299000::numeric,
      ARRAY[
        'Hotel dekat pelabuhan Tiga Raja',
        'Kapal wisata Batu Gantung',
        'Makan siang di Rumah Makan Marina'
      ]::text[],
      ARRAY[
        '1 malam menginap di hotel mitra area Tiga Raja (Standard Room)',
        'Tiket kapal wisata Batu Gantung (PP)',
        '1x Voucher makan siang di Rumah Makan Marina',
        'E-Voucher QR terpadu ParapatGo'
      ]::text[],
      ARRAY[
        'Transportasi dari/ke kota asal',
        'Pengeluaran pribadi di luar paket'
      ]::text[],
      NULL::text,
      ''::text,
      ARRAY[
        'Hari 1: Check-in hotel (14.00) → Jalan sore di Pantai Bebas Parapat',
        'Hari 2: Sarapan → Wisata kapal Batu Gantung → Makan siang di RM Marina → Check-out'
      ]::text[]
    ),
    (
      'Paket Hemat Jelajah Alam Sibaganding',
      'Paket Hemat',
      'Paket Hemat',
      '2 HARI 1 MALAM',
      449000::numeric,
      ARRAY[
        'Hotel Tiga Raja + sarapan',
        'Monkey Forest Sibaganding',
        'Wisata perahu Batu Gantung'
      ]::text[],
      ARRAY[
        '1 malam menginap + sarapan',
        'Tiket masuk Monkey Forest Sibaganding',
        'Perahu wisata Batu Gantung',
        'E-Voucher QR digital'
      ]::text[],
      ARRAY[
        'Transportasi antar titik darat',
        'Makan malam'
      ]::text[],
      NULL::text,
      ''::text,
      ARRAY[
        'Hari 1: Check-in → Kunjungan Monkey Forest Sibaganding → Sunset Danau Toba',
        'Hari 2: Sarapan → Tur perahu Batu Gantung → Check-out'
      ]::text[]
    ),
    (
      'Paket Hemat Backpacker Toba',
      'Paket Hemat',
      'Paket Hemat',
      '3 HARI 2 MALAM',
      649000::numeric,
      ARRAY[
        '2 malam hotel ekonomis',
        'Trekking ekowisata Girsang',
        'Sunrise Dolok Simarbalatuk'
      ]::text[],
      ARRAY[
        '2 malam kamar ekonomis mitra Parapat',
        'Pemandu lokal trekking Harangan Girsang & Dolok Simarbalatuk',
        '1x Voucher kopi di kedai mitra'
      ]::text[],
      ARRAY[
        'Perlengkapan trekking pribadi',
        'Makan siang & malam'
      ]::text[],
      NULL::text,
      ''::text,
      ARRAY[
        'Hari 1: Kedatangan di Parapat → Check-in → Pantai Bebas',
        'Hari 2: Trekking Harangan Girsang Paradise → Ngopi sore',
        'Hari 3: Sunrise Dolok Simarbalatuk → Check-out'
      ]::text[]
    ),
    (
      'Paket Komplit Heritage Toba',
      'Paket Komplit',
      'Paket Komplit',
      '3 HARI 2 MALAM',
      1850000::numeric,
      ARRAY[
        'Resor Niagara - Deluxe Lake View',
        'Kapal privat & pemandu',
        'Pesanggrahan Bung Karno'
      ]::text[],
      ARRAY[
        '2 malam di Hotel Niagara Parapat (Deluxe Lake View)',
        'Sewa kapal privat wisata Batu Gantung & Teluk Parapat',
        'Tur budaya Huta Simandalahi & Pesanggrahan Bung Karno',
        '2x Voucher kuliner khas Batak & Nusantara'
      ]::text[],
      ARRAY[
        'Tiket pesawat/transportasi luar Parapat'
      ]::text[],
      NULL::text,
      ''::text,
      ARRAY[
        'Hari 1: Check-in Niagara Parapat → Makan malam tepi danau',
        'Hari 2: Kapal privat Batu Gantung → Wisata sejarah & budaya',
        'Hari 3: Fasilitas resor → Check-out'
      ]::text[]
    ),
    (
      'Paket Komplit Smart Cabin Bobocabin',
      'Paket Komplit',
      'Paket Komplit',
      '3 HARI 2 MALAM',
      2950000::numeric,
      ARRAY[
        'Smart Cabin Bobocabin',
        'BBQ & fire pit',
        'Tur Samosir'
      ]::text[],
      ARRAY[
        '2 malam di Bobocabin Patra Parapat',
        'Paket BBQ & Fire Pit malam hari',
        'Speedboat charter Parapat - Tuktuk Samosir (PP)',
        'Voucher kafe & kuliner Parapat'
      ]::text[],
      ARRAY[
        'Belanja suvenir pribadi'
      ]::text[],
      NULL::text,
      ''::text,
      ARRAY[
        'Hari 1: Check-in Bobocabin → Malam BBQ & api unggun',
        'Hari 2: Speedboat ke Tuktuk Samosir → Kembali ke Parapat',
        'Hari 3: Santai pagi menghadap danau → Check-out'
      ]::text[]
    )
) AS seed(
  title,
  package_type,
  tier_badge,
  duration_label,
  price_per_person,
  highlights,
  included_items,
  excluded_items,
  image_url,
  description,
  schedule
)
WHERE NOT EXISTS (
  SELECT 1
  FROM public.tour_packages AS existing
  WHERE lower(btrim(existing.title)) = lower(btrim(seed.title))
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
REVOKE INSERT, UPDATE, DELETE ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE (full_name, phone) ON public.profiles TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'profiles_read_own'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY profiles_read_own
        ON public.profiles FOR SELECT TO authenticated
        USING (id = auth.uid())
    $policy$;
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS public.booking_requests (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text,
  kind text NOT NULL CHECK (kind IN ('hotel', 'culinary', 'boat', 'package', 'itinerary')),
  item_id bigint,
  item_name text NOT NULL,
  estimate_total numeric(12, 2) NOT NULL DEFAULT 0 CHECK (estimate_total >= 0),
  final_total numeric(12, 2) CHECK (final_total IS NULL OR final_total >= 0),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending_approval'
    CHECK (status IN ('pending_approval', 'approved_unpaid', 'paid', 'rejected', 'cancelled')),
  payment_method text,
  payment_channel text CHECK (payment_channel IS NULL OR payment_channel IN ('qris', 'ewallet', 'mbanking')),
  payment_code text,
  payment_status text NOT NULL DEFAULT 'unpaid'
    CHECK (payment_status IN ('unpaid', 'pending_verification', 'paid')),
  approved_at timestamptz,
  paid_at timestamptz,
  admin_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS booking_requests_user_created_idx
  ON public.booking_requests (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS booking_requests_status_created_idx
  ON public.booking_requests (status, created_at DESC);
CREATE INDEX IF NOT EXISTS booking_requests_payment_status_idx
  ON public.booking_requests (payment_status, created_at DESC);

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
GRANT USAGE, SELECT ON SEQUENCE public.booking_requests_id_seq TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'booking_requests'
      AND policyname = 'booking_requests_read_own_or_admin'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY booking_requests_read_own_or_admin
        ON public.booking_requests FOR SELECT TO authenticated
        USING (user_id = auth.uid() OR public.is_parapatgo_admin())
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'booking_requests'
      AND policyname = 'booking_requests_create_own_pending'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY booking_requests_create_own_pending
        ON public.booking_requests FOR INSERT TO authenticated
        WITH CHECK (user_id = auth.uid() AND status = 'pending_approval' AND payment_status = 'unpaid')
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'booking_requests'
      AND policyname = 'booking_requests_admin_update'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY booking_requests_admin_update
        ON public.booking_requests FOR UPDATE TO authenticated
        USING (public.is_parapatgo_admin())
        WITH CHECK (public.is_parapatgo_admin())
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'booking_requests'
      AND policyname = 'booking_requests_customer_cancel_pending'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY booking_requests_customer_cancel_pending
        ON public.booking_requests FOR UPDATE TO authenticated
        USING (user_id = auth.uid() AND status = 'pending_approval')
        WITH CHECK (user_id = auth.uid() AND status = 'cancelled')
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'booking_requests'
      AND policyname = 'booking_requests_customer_submit_payment'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY booking_requests_customer_submit_payment
        ON public.booking_requests FOR UPDATE TO authenticated
        USING (user_id = auth.uid() AND status = 'approved_unpaid')
        WITH CHECK (
          user_id = auth.uid()
          AND status = 'approved_unpaid'
          AND payment_status IN ('unpaid', 'pending_verification')
          AND payment_channel IN ('qris', 'ewallet', 'mbanking')
          AND nullif(btrim(payment_method), '') IS NOT NULL
          AND nullif(btrim(payment_code), '') IS NOT NULL
        )
    $policy$;
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS public.saved_itineraries (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  start_date date NOT NULL,
  people integer NOT NULL CHECK (people > 0),
  days jsonb NOT NULL,
  activities jsonb NOT NULL,
  estimate_total numeric(12, 2) NOT NULL DEFAULT 0 CHECK (estimate_total >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS saved_itineraries_user_created_idx
  ON public.saved_itineraries (user_id, created_at DESC);

ALTER TABLE public.saved_itineraries ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON public.saved_itineraries TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.saved_itineraries_id_seq TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'saved_itineraries'
      AND policyname = 'saved_itineraries_owner_access'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY saved_itineraries_owner_access
        ON public.saved_itineraries FOR ALL TO authenticated
        USING (user_id = auth.uid())
        WITH CHECK (user_id = auth.uid())
    $policy$;
  END IF;
END
$$;

DO $$
DECLARE
  v_catalog_table text;
  v_sequence_name text;
BEGIN
  FOREACH v_catalog_table IN ARRAY ARRAY[
    'hotels',
    'destinations',
    'culinaries',
    'boats',
    'tour_packages'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', v_catalog_table);
    EXECUTE format(
      'GRANT SELECT ON TABLE public.%I TO anon, authenticated',
      v_catalog_table
    );
    EXECUTE format(
      'GRANT INSERT, UPDATE, DELETE ON TABLE public.%I TO authenticated',
      v_catalog_table
    );

    v_sequence_name := pg_get_serial_sequence(
      format('public.%I', v_catalog_table),
      'id'
    );
    IF v_sequence_name IS NOT NULL THEN
      EXECUTE format(
        'GRANT USAGE, SELECT ON SEQUENCE %s TO authenticated',
        v_sequence_name
      );
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'public'
        AND tablename = v_catalog_table
        AND policyname = 'catalog_public_read'
    ) THEN
      EXECUTE format(
        'CREATE POLICY catalog_public_read ON public.%I FOR SELECT TO anon, authenticated USING (true)',
        v_catalog_table
      );
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'public'
        AND tablename = v_catalog_table
        AND policyname = 'catalog_admin_manage'
    ) THEN
      EXECUTE format(
        'CREATE POLICY catalog_admin_manage ON public.%I FOR ALL TO authenticated USING (public.is_parapatgo_admin()) WITH CHECK (public.is_parapatgo_admin())',
        v_catalog_table
      );
    END IF;
  END LOOP;
END
$$;

INSERT INTO storage.buckets (id, name, public)
VALUES ('catalog-images', 'catalog-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname = 'catalog_images_public_read'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY catalog_images_public_read
        ON storage.objects FOR SELECT TO public
        USING (bucket_id = 'catalog-images')
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname = 'catalog_images_admin_manage'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY catalog_images_admin_manage
        ON storage.objects FOR ALL TO authenticated
        USING (bucket_id = 'catalog-images' AND public.is_parapatgo_admin())
        WITH CHECK (bucket_id = 'catalog-images' AND public.is_parapatgo_admin())
    $policy$;
  END IF;
END
$$;

NOTIFY pgrst, 'reload schema';
