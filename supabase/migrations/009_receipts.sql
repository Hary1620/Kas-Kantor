-- Bucket private: maks 5 MB, hanya JPG/PNG/PDF
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 5242880, array['image/jpeg', 'image/png', 'application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'application/pdf'];

-- Hanya admin; sengaja TIDAK ada kebijakan hapus
create policy "receipts_admin_select" on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and public.is_admin());
create policy "receipts_admin_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'receipts' and public.is_admin());
create policy "receipts_admin_update" on storage.objects for update to authenticated
  using (bucket_id = 'receipts' and public.is_admin())
  with check (bucket_id = 'receipts' and public.is_admin());

-- Format alamat file dikunci di database
alter table public.payments add constraint payments_receipt_path_check
  check (receipt_path is null or receipt_path ~
    '^(payment|transaction)/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|pdf)$');
alter table public.transactions add constraint transactions_receipt_path_check
  check (receipt_path is null or receipt_path ~
    '^(payment|transaction)/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|pdf)$');

-- Pasang/ganti bukti pada pembayaran yang sudah ada (payments tidak bisa diubah langsung)
create or replace function public.set_payment_receipt(p_payment_id uuid, p_receipt_path text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Akses ditolak' using errcode = '42501';
  end if;
  if p_receipt_path !~ '^payment/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|pdf)$' then
    raise exception 'Format alamat bukti tidak valid';
  end if;

  update payments set receipt_path = p_receipt_path
   where id = p_payment_id and status = 'valid';
  if not found then
    raise exception 'Pembayaran tidak ditemukan atau sudah dibatalkan';
  end if;

  update transactions set receipt_path = p_receipt_path where payment_id = p_payment_id;

  insert into audit_logs (actor_id, action, table_name, record_id, details)
  values (auth.uid(), 'set_payment_receipt', 'payments', p_payment_id,
          jsonb_build_object('receipt_path', p_receipt_path));
end $$;

revoke execute on function public.set_payment_receipt(uuid, text) from public, anon;
grant execute on function public.set_payment_receipt(uuid, text) to authenticated;