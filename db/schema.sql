-- PostgreSQL schema for Huurbaken GmbH leads
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.leads (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at    timestamptz NOT NULL DEFAULT now(),
  status        text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'offer', 'closed', 'lost')),
  locale        text NOT NULL CHECK (locale IN ('nl', 'en')),
  property_type text NOT NULL,
  postcode      text NOT NULL,
  house_number  text NOT NULL,
  city          text,
  units         int NOT NULL CHECK (units BETWEEN 1 AND 999),
  occupancy     text NOT NULL,
  est_value     text,
  monthly_rent  text,
  timeline      text,
  message       text,
  first_name    text NOT NULL,
  last_name     text NOT NULL,
  email         text NOT NULL,
  phone         text NOT NULL,
  contact_time  text NOT NULL,
  consent_at    timestamptz NOT NULL,
  utm           jsonb,
  ip_hash       text NOT NULL
);

CREATE INDEX IF NOT EXISTS leads_created_at_idx ON public.leads (created_at DESC);
CREATE INDEX IF NOT EXISTS leads_email_postcode_idx ON public.leads (email, postcode);
