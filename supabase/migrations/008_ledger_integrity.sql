-- Aturan: tanggal pembayaran tidak boleh di masa depan (waktu Jakarta)
create or replace function public.guard_payment_date()
returns trigger language plpgsql as $$
begin
  if new.paid_at > (now() at time zone 'Asia/Jakarta')::date then
    raise exception 'Tanggal pembayaran tidak boleh di masa depan.';
  end if;
  return new;
end $$;

CREATE TRIGGER trg_guard_payment_date
BEFORE INSERT OR UPDATE OF paid_at
ON public.payments
FOR EACH ROW
EXECUTE FUNCTION public.guard_payment_date();

-- Pemeriksa integritas: setiap baris = satu jenis masalah, problem_count harus 0
create or replace function public.ledger_health()
returns table (check_name text, problem_count int)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Akses ditolak' using errcode = '42501';
  end if;

  return query
  select 'Pembayaran valid tanpa tepat satu transaksi pemasukan yang sesuai'::text, count(*)::int
  from payments p
  where p.status = 'valid'
    and (select count(*) from transactions t
         where t.payment_id = p.id and t.status = 'valid'
           and t.type = 'income' and t.amount = p.amount) <> 1;

  return query
  select 'Pembayaran dibatalkan tetapi transaksinya masih valid'::text, count(*)::int
  from payments p join transactions t on t.payment_id = p.id
  where p.status = 'void' and t.status = 'valid';

  return query
  select 'Nominal atau tanggal transaksi berbeda dari pembayarannya'::text, count(*)::int
  from transactions t join payments p on p.id = t.payment_id
  where t.amount <> p.amount or t.transaction_date <> p.paid_at;

  return query
  select 'Kewajiban dibayar melebihi nominalnya'::text, count(*)::int
  from member_dues_summary where total_paid > amount_due;

  return query
  select 'Pembayaran valid pada kewajiban yang dibatalkan'::text, count(*)::int
  from payments p join member_dues md on md.id = p.member_due_id
  where p.status = 'valid' and md.is_cancelled;

  return query
  select 'Pembayaran valid pada periode yang dibatalkan'::text, count(*)::int
  from payments p
  join member_dues md on md.id = p.member_due_id
  join dues_periods dp on dp.id = md.period_id
  where p.status = 'valid' and dp.status = 'cancelled';

  return query
  select 'Saldo publik berbeda dari hitungan ulang'::text, count(*)::int
  from (select balance from public.public_summary()) s
  where s.balance <> (select coalesce(sum(case when type = 'income' then amount else -amount end), 0)
                      from transactions where status = 'valid');
end $$;

revoke execute on function public.ledger_health() from public, anon;
grant execute on function public.ledger_health() to authenticated;