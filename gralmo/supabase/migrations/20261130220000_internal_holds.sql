ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS record_type text;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS partner text;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS external_order_id text;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS request_hash text;

CREATE UNIQUE INDEX IF NOT EXISTS reservations_internal_hold_order_uidx
  ON public.reservations (partner, external_order_id)
  WHERE record_type = 'internal_hold';

CREATE INDEX IF NOT EXISTS reservations_internal_hold_expiry_idx
  ON public.reservations (hold_until)
  WHERE record_type = 'internal_hold';
