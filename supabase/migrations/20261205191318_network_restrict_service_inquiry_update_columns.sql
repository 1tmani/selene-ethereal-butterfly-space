-- Providers may change inquiry status only, never rewrite the buyer's brief or identity.
revoke update on table public.network_service_inquiries from authenticated;
grant update(status,updated_at) on table public.network_service_inquiries to authenticated;
