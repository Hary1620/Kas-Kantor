# Kas Kantor

Aplikasi pembukuan kas bersama: dashboard publik (read-only) dan panel admin (login).
Stack: Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase (PostgreSQL + Auth), Recharts, Vercel.

## 1. Instalasi
Prasyarat: Node.js 20+ dan akun Supabase, GitHub, Vercel.

```bash
git clone <url-repository>
cd kas-kita
npm install
```

## 2. Konfigurasi Supabase
1. Buat proyek di supabase.com (region Southeast Asia / Singapore).
2. Salin **Project URL** dan **anon/publishable key** dari Project Settings → API Keys.
3. Salin `.env.example` menjadi `.env.local`, lalu isi:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
   Jangan pernah memakai atau menyimpan `service_role` key di repository atau frontend.
4. Authentication → Sign In / Providers: matikan **Allow new users to sign up** (akun admin dibuat manual).

## 3. Menjalankan migration
Buka **SQL Editor** di Supabase, lalu jalankan semua file di folder `supabase/migrations/`
**berurutan sesuai nomor file** (001, 002, 003, ...). Setiap file dijalankan sekali.
RLS sudah aktif di semua tabel oleh migration.

## 4. Membuat akun admin pertama
1. Supabase → Authentication → Users → Add user → Create new user (email + password, centang Auto Confirm User).
2. Salin **User UID**, lalu jalankan di SQL Editor:
   ```sql
   insert into public.profiles (id, full_name, role)
   values ('USER_UID', 'Nama Admin', 'admin');
   ```
   Akun tanpa baris di `profiles` bukan admin dan tidak dapat mengakses data.

## 5. Menjalankan secara lokal
```bash
npm run dev      # http://localhost:3000
npm run build    # uji build produksi
```
Halaman publik: `/`. Login admin: `/login`. Panel admin: `/admin`.

## 6. Deploy ke Vercel
1. Push repository ke GitHub.
2. Vercel → Add New Project → pilih repository (framework Next.js terdeteksi otomatis).
3. Environment Variables: isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Deploy.
5. Supabase → Authentication → URL Configuration: isi **Site URL** dengan alamat Vercel,
   dan tambahkan `https://<alamat-vercel>/**` serta `http://localhost:3000/**` ke **Redirect URLs**.
6. Setiap `git push` ke branch `main` otomatis men-deploy ulang.