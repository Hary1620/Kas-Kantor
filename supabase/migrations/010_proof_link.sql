insert into public.app_settings (key, value) values
  ('proof_spreadsheet_url', '""'::jsonb),
  ('proof_link_public', 'true'::jsonb)
on conflict (key) do nothing;

-- Pengunjung hanya menerima tautannya, dan hanya jika admin mengizinkan
create or replace function public.public_proof_link()
returns text
language sql stable security definer set search_path = public as $$
  select case
    when coalesce((select value::text = 'true' from app_settings where key = 'proof_link_public'), false)
    then nullif(coalesce((select value #>> '{}' from app_settings where key = 'proof_spreadsheet_url'), ''), '')
    else null
  end;
$$;

revoke execute on function public.public_proof_link() from public;
grant execute on function public.public_proof_link() to anon, authenticated;