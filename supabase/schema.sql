-- GIS (Galilée Ivoire Service) — Schéma PostgreSQL pour Supabase
-- Exécuter ce script dans Supabase > SQL Editor :
-- https://supabase.com/dashboard/project/vhvatijquhfctuacfbwn/sql/new

CREATE TABLE IF NOT EXISTS public.users (
  id SERIAL PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'client',
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.members (
  id TEXT PRIMARY KEY,
  uid TEXT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  assigned_by_uid TEXT NOT NULL,
  staff_viewer_uids JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.store_settings (
  id TEXT PRIMARY KEY,
  brand_acronym TEXT NOT NULL,
  company_name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  location TEXT NOT NULL,
  closing_slogan TEXT NOT NULL,
  phones JSONB NOT NULL,
  hardware JSONB NOT NULL,
  beverages JSONB NOT NULL,
  commitments JSONB NOT NULL,
  theme TEXT NOT NULL DEFAULT 'light',
  default_model TEXT NOT NULL DEFAULT 'editorial',
  default_format TEXT NOT NULL DEFAULT 'landscape',
  currency_label TEXT NOT NULL DEFAULT 'FCFA',
  delivery_fee_fcfa INTEGER NOT NULL DEFAULT 2000,
  free_delivery_threshold_fcfa INTEGER NOT NULL DEFAULT 50000,
  hours_weekdays TEXT NOT NULL,
  hours_saturday TEXT NOT NULL,
  hours_sunday TEXT NOT NULL,
  whatsapp_phone TEXT NOT NULL,
  email TEXT NOT NULL,
  accepted_payments JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.land_listings (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  price_fcfa INTEGER NOT NULL CHECK (price_fcfa > 0),
  description TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  barcode TEXT NOT NULL DEFAULT '',
  pole TEXT NOT NULL,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  unit_label TEXT NOT NULL,
  price_fcfa INTEGER NOT NULL DEFAULT 0,
  wholesale_price_fcfa INTEGER NOT NULL DEFAULT 0,
  wholesale_min_qty INTEGER NOT NULL DEFAULT 10,
  purchase_cost_fcfa INTEGER NOT NULL DEFAULT 0,
  target_margin_pct DOUBLE PRECISION NOT NULL DEFAULT 18,
  in_stock BOOLEAN NOT NULL DEFAULT true,
  stock_qty INTEGER NOT NULL DEFAULT 0,
  critical_stock_threshold INTEGER NOT NULL DEFAULT 15,
  priority_score INTEGER NOT NULL DEFAULT 50,
  order_count INTEGER NOT NULL DEFAULT 0,
  outflow_qty INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.invoices (
  id TEXT PRIMARY KEY,
  doc_type TEXT NOT NULL,
  code TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL DEFAULT '',
  customer_address TEXT NOT NULL DEFAULT '',
  delivery_mode TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL,
  discount_fcfa INTEGER NOT NULL DEFAULT 0,
  delivery_fee_fcfa INTEGER NOT NULL DEFAULT 0,
  ciment_quincaillerie_subtotal INTEGER NOT NULL DEFAULT 0,
  boissons_subtotal INTEGER NOT NULL DEFAULT 0,
  total_fcfa INTEGER NOT NULL DEFAULT 0,
  created_by_uid TEXT NOT NULL,
  created_by_name TEXT NOT NULL,
  assigned_loader_name TEXT NOT NULL DEFAULT '',
  assigned_driver_name TEXT NOT NULL DEFAULT '',
  staff_reader_uids JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.invoice_items (
  id TEXT PRIMARY KEY,
  invoice_id TEXT NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  pole TEXT NOT NULL,
  name TEXT NOT NULL,
  unit_label TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  applied_unit_price INTEGER NOT NULL,
  is_wholesale BOOLEAN NOT NULL DEFAULT false,
  line_total INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS public.purchase_orders (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  pole_scope TEXT NOT NULL,
  supplier_name TEXT NOT NULL,
  supplier_phone TEXT NOT NULL DEFAULT '',
  supplier_address TEXT NOT NULL DEFAULT '',
  expected_delivery_date TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL,
  total_estimated_fcfa INTEGER NOT NULL DEFAULT 0,
  notes TEXT NOT NULL DEFAULT '',
  created_by_uid TEXT NOT NULL,
  created_by_name TEXT NOT NULL,
  staff_reader_uids JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.purchase_order_items (
  id TEXT PRIMARY KEY,
  purchase_order_id TEXT NOT NULL REFERENCES public.purchase_orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  pole TEXT NOT NULL,
  name TEXT NOT NULL,
  unit_label TEXT NOT NULL,
  current_stock_at_order INTEGER NOT NULL DEFAULT 0,
  critical_threshold INTEGER NOT NULL DEFAULT 15,
  quantity INTEGER NOT NULL,
  estimated_unit_cost_fcfa INTEGER NOT NULL DEFAULT 0,
  line_total_fcfa INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.conversations (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  is_team_channel BOOLEAN NOT NULL DEFAULT false,
  participant_uids JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_message_text TEXT NOT NULL DEFAULT '',
  last_sender_name TEXT NOT NULL DEFAULT '',
  created_by_uid TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_uid TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  sender_role TEXT NOT NULL,
  text TEXT NOT NULL,
  participant_uids JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id TEXT PRIMARY KEY,
  actor_uid TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  target_label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Sécurité RLS : lecture publique du catalogue, des paramètres et des terrains publiés.
-- Les écritures serveur utilisent SUPABASE_SECRET_KEY (qui contourne RLS côté backend sécurisé).
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.land_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products" ON public.products
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read store_settings" ON public.store_settings;
CREATE POLICY "Public read store_settings" ON public.store_settings
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read published land listings"
  ON public.land_listings;
CREATE POLICY "Public read published land listings" ON public.land_listings
  FOR SELECT USING (is_published = true);

-- Droits d'accès PostgreSQL pour les rôles Supabase
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON
  public.products,
  public.store_settings,
  public.land_listings
TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- ---------------------------------------------------------------------------
-- Migration complète, indexation et intégrité référentielle
-- ---------------------------------------------------------------------------

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.users'::regclass AND conname = 'users_role_check') THEN
    ALTER TABLE public.users ADD CONSTRAINT users_role_check CHECK (
      role IN ('super_admin', 'admin_patron', 'caisse', 'chargeur',
        'chauffeur', 'gerant_boisson', 'gerant_ciment', 'client')
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.members'::regclass AND conname = 'members_role_check') THEN
    ALTER TABLE public.members ADD CONSTRAINT members_role_check CHECK (
      role IN ('super_admin', 'admin_patron', 'caisse', 'chargeur',
        'chauffeur', 'gerant_boisson', 'gerant_ciment')
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.products'::regclass AND conname = 'products_pole_check') THEN
    ALTER TABLE public.products ADD CONSTRAINT products_pole_check
      CHECK (pole IN ('ciment', 'quincaillerie', 'boissons'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.products'::regclass AND conname = 'products_price_check') THEN
    ALTER TABLE public.products ADD CONSTRAINT products_price_check
      CHECK (price_fcfa >= 0 AND wholesale_price_fcfa >= 0 AND purchase_cost_fcfa >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.products'::regclass AND conname = 'products_quantities_check') THEN
    ALTER TABLE public.products ADD CONSTRAINT products_quantities_check
      CHECK (stock_qty >= 0 AND critical_stock_threshold >= 0 AND wholesale_min_qty >= 1);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.invoices'::regclass AND conname = 'invoices_doc_type_check') THEN
    ALTER TABLE public.invoices ADD CONSTRAINT invoices_doc_type_check
      CHECK (doc_type IN ('facture', 'devis'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.invoices'::regclass AND conname = 'invoices_status_check') THEN
    ALTER TABLE public.invoices ADD CONSTRAINT invoices_status_check CHECK (
      status IN ('brouillon', 'en_attente', 'en_preparation', 'prete_livree', 'payee', 'annulee')
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.invoices'::regclass AND conname = 'invoices_delivery_mode_check') THEN
    ALTER TABLE public.invoices ADD CONSTRAINT invoices_delivery_mode_check
      CHECK (delivery_mode IN ('retrait_magasin', 'livraison_locale'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.invoices'::regclass AND conname = 'invoices_payment_method_check') THEN
    ALTER TABLE public.invoices ADD CONSTRAINT invoices_payment_method_check
      CHECK (payment_method IN ('especes', 'orange_money', 'wave', 'mtn_momo'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.invoices'::regclass AND conname = 'invoices_amounts_check') THEN
    ALTER TABLE public.invoices ADD CONSTRAINT invoices_amounts_check CHECK (
      discount_fcfa >= 0 AND delivery_fee_fcfa >= 0 AND
      ciment_quincaillerie_subtotal >= 0 AND boissons_subtotal >= 0 AND total_fcfa >= 0
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.invoice_items'::regclass AND conname = 'invoice_items_quantity_check') THEN
    ALTER TABLE public.invoice_items ADD CONSTRAINT invoice_items_quantity_check
      CHECK (quantity > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.invoice_items'::regclass AND conname = 'invoice_items_amounts_check') THEN
    ALTER TABLE public.invoice_items ADD CONSTRAINT invoice_items_amounts_check
      CHECK (applied_unit_price >= 0 AND line_total >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.purchase_orders'::regclass AND conname = 'purchase_orders_pole_scope_check') THEN
    ALTER TABLE public.purchase_orders ADD CONSTRAINT purchase_orders_pole_scope_check
      CHECK (pole_scope IN ('ciment', 'quincaillerie', 'boissons', 'mixte'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.purchase_orders'::regclass AND conname = 'purchase_orders_status_check') THEN
    ALTER TABLE public.purchase_orders ADD CONSTRAINT purchase_orders_status_check
      CHECK (status IN ('brouillon', 'envoye', 'receptionne', 'annule'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.purchase_orders'::regclass AND conname = 'purchase_orders_amount_check') THEN
    ALTER TABLE public.purchase_orders ADD CONSTRAINT purchase_orders_amount_check
      CHECK (total_estimated_fcfa >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.purchase_order_items'::regclass AND conname = 'purchase_order_items_pole_check') THEN
    ALTER TABLE public.purchase_order_items ADD CONSTRAINT purchase_order_items_pole_check
      CHECK (pole IN ('ciment', 'quincaillerie', 'boissons'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.purchase_order_items'::regclass AND conname = 'purchase_order_items_quantities_check') THEN
    ALTER TABLE public.purchase_order_items ADD CONSTRAINT purchase_order_items_quantities_check
      CHECK (current_stock_at_order >= 0 AND critical_threshold >= 0 AND quantity > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.purchase_order_items'::regclass AND conname = 'purchase_order_items_amounts_check') THEN
    ALTER TABLE public.purchase_order_items ADD CONSTRAINT purchase_order_items_amounts_check
      CHECK (estimated_unit_cost_fcfa >= 0 AND line_total_fcfa >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.conversations'::regclass AND conname = 'conversations_type_check') THEN
    ALTER TABLE public.conversations ADD CONSTRAINT conversations_type_check
      CHECK (type IN ('groupe', 'direct'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.messages'::regclass AND conname = 'messages_text_check') THEN
    ALTER TABLE public.messages ADD CONSTRAINT messages_text_check
      CHECK (length(btrim(text)) > 0);
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS users_role_idx ON public.users(role);
CREATE INDEX IF NOT EXISTS members_uid_idx ON public.members(uid);
CREATE INDEX IF NOT EXISTS members_email_idx ON public.members(email);
CREATE INDEX IF NOT EXISTS members_role_idx ON public.members(role);
CREATE INDEX IF NOT EXISTS land_listings_published_idx
  ON public.land_listings(is_published, created_at DESC);
CREATE INDEX IF NOT EXISTS products_pole_category_idx
  ON public.products(pole, category);
CREATE INDEX IF NOT EXISTS products_barcode_idx ON public.products(barcode);
CREATE INDEX IF NOT EXISTS products_priority_idx
  ON public.products(priority_score DESC);
CREATE INDEX IF NOT EXISTS invoices_created_by_uid_idx
  ON public.invoices(created_by_uid);
CREATE INDEX IF NOT EXISTS invoices_status_idx ON public.invoices(status);
CREATE INDEX IF NOT EXISTS invoices_created_at_idx
  ON public.invoices(created_at DESC);
CREATE INDEX IF NOT EXISTS invoice_items_invoice_idx
  ON public.invoice_items(invoice_id);
CREATE INDEX IF NOT EXISTS purchase_orders_created_by_uid_idx
  ON public.purchase_orders(created_by_uid);
CREATE INDEX IF NOT EXISTS purchase_orders_status_idx
  ON public.purchase_orders(status);
CREATE INDEX IF NOT EXISTS purchase_order_items_order_idx
  ON public.purchase_order_items(purchase_order_id);
CREATE INDEX IF NOT EXISTS messages_conversation_created_idx
  ON public.messages(conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS audit_logs_actor_idx
  ON public.audit_logs(actor_uid);
CREATE INDEX IF NOT EXISTS audit_logs_created_at_idx
  ON public.audit_logs(created_at DESC);

-- Mise a jour automatique des timestamps.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_users_updated_at ON public.users;
CREATE TRIGGER set_users_updated_at
BEFORE UPDATE ON public.users
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_members_updated_at ON public.members;
CREATE TRIGGER set_members_updated_at
BEFORE UPDATE ON public.members
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_store_settings_updated_at ON public.store_settings;
CREATE TRIGGER set_store_settings_updated_at
BEFORE UPDATE ON public.store_settings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_land_listings_updated_at ON public.land_listings;
CREATE TRIGGER set_land_listings_updated_at
BEFORE UPDATE ON public.land_listings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_products_updated_at ON public.products;
CREATE TRIGGER set_products_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_invoices_updated_at ON public.invoices;
CREATE TRIGGER set_invoices_updated_at
BEFORE UPDATE ON public.invoices
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_purchase_orders_updated_at ON public.purchase_orders;
CREATE TRIGGER set_purchase_orders_updated_at
BEFORE UPDATE ON public.purchase_orders
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_conversations_updated_at ON public.conversations;
CREATE TRIGGER set_conversations_updated_at
BEFORE UPDATE ON public.conversations
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Helper RLS sécurisé pour connaître le rôle de l'utilisateur authentifié.
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users
    WHERE uid = auth.uid()::text
      AND role = 'super_admin'
  )
  OR (auth.jwt() ->> 'email') = 'cimentq@gmail.com';
$$;

REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

-- Politiques utilisateur, factures, commandes, conversations et audit.
DROP POLICY IF EXISTS "Users read own profile" ON public.users;
CREATE POLICY "Users read own profile" ON public.users
  FOR SELECT TO authenticated
  USING (uid = auth.uid()::text OR public.is_super_admin());

DROP POLICY IF EXISTS "Members read for staff" ON public.members;
CREATE POLICY "Members read for staff" ON public.members
  FOR SELECT TO authenticated
  USING (
    uid = auth.uid()::text
    OR public.is_super_admin()
  );

DROP POLICY IF EXISTS "Clients read own invoices" ON public.invoices;
CREATE POLICY "Clients read own invoices" ON public.invoices
  FOR SELECT TO authenticated
  USING (
    created_by_uid = auth.uid()::text
    OR staff_reader_uids @> jsonb_build_array(auth.uid()::text)
    OR public.is_super_admin()
  );

DROP POLICY IF EXISTS "Authenticated insert own invoices" ON public.invoices;
CREATE POLICY "Authenticated insert own invoices" ON public.invoices
  FOR INSERT TO authenticated
  WITH CHECK (created_by_uid = auth.uid()::text);

DROP POLICY IF EXISTS "Owners update own invoices" ON public.invoices;
CREATE POLICY "Owners update own invoices" ON public.invoices
  FOR UPDATE TO authenticated
  USING (
    created_by_uid = auth.uid()::text
    OR staff_reader_uids @> jsonb_build_array(auth.uid()::text)
    OR public.is_super_admin()
  )
  WITH CHECK (
    created_by_uid = auth.uid()::text
    OR staff_reader_uids @> jsonb_build_array(auth.uid()::text)
    OR public.is_super_admin()
  );

DROP POLICY IF EXISTS "Invoice items follow invoices" ON public.invoice_items;
CREATE POLICY "Invoice items follow invoices" ON public.invoice_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.invoices i
      WHERE i.id = invoice_id
        AND (
          i.created_by_uid = auth.uid()::text
          OR i.staff_reader_uids @> jsonb_build_array(auth.uid()::text)
          OR public.is_super_admin()
        )
    )
  );

DROP POLICY IF EXISTS "Purchase orders follow staff readers" ON public.purchase_orders;
CREATE POLICY "Purchase orders follow staff readers" ON public.purchase_orders
  FOR SELECT TO authenticated
  USING (
    created_by_uid = auth.uid()::text
    OR staff_reader_uids @> jsonb_build_array(auth.uid()::text)
    OR public.is_super_admin()
  );

DROP POLICY IF EXISTS "Purchase order items follow purchase orders"
  ON public.purchase_order_items;
CREATE POLICY "Purchase order items follow purchase orders"
  ON public.purchase_order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.purchase_orders po
      WHERE po.id = purchase_order_id
        AND (
          po.created_by_uid = auth.uid()::text
          OR po.staff_reader_uids @> jsonb_build_array(auth.uid()::text)
          OR public.is_super_admin()
        )
    )
  );

DROP POLICY IF EXISTS "Conversation participants read" ON public.conversations;
CREATE POLICY "Conversation participants read" ON public.conversations
  FOR SELECT TO authenticated
  USING (
    created_by_uid = auth.uid()::text
    OR participant_uids @> jsonb_build_array(auth.uid()::text)
    OR is_team_channel
    OR public.is_super_admin()
  );

DROP POLICY IF EXISTS "Messages follow accessible conversations" ON public.messages;
CREATE POLICY "Messages follow accessible conversations" ON public.messages
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.conversations c
      WHERE c.id = conversation_id
        AND (
          c.created_by_uid = auth.uid()::text
          OR c.participant_uids @> jsonb_build_array(auth.uid()::text)
          OR c.is_team_channel
          OR public.is_super_admin()
        )
    )
  );

DROP POLICY IF EXISTS "Super admins read audit logs" ON public.audit_logs;
CREATE POLICY "Super admins read audit logs" ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.is_super_admin());

-- Aucune écriture directe depuis les clés publiques. Les opérations passent par
-- le backend sécurisé avec la clé secrète/service_role.
GRANT SELECT ON
  public.users,
  public.members,
  public.store_settings,
  public.land_listings,
  public.products,
  public.invoices,
  public.invoice_items,
  public.purchase_orders,
  public.purchase_order_items,
  public.conversations,
  public.messages,
  public.audit_logs
TO authenticated;

