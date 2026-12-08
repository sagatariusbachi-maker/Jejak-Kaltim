-- JEJAK KALTIM v3: tambahan skema. Jalankan SETELAH schema.sql lama, di SQL Editor Supabase.

-- 1. Kode undangan guru (tabel tertutup: hanya bisa dibaca lewat fungsi di bawah)
create table if not exists public.kode_undangan (
  kode text primary key,
  aktif boolean not null default true,
  dibuat timestamptz not null default now()
);
alter table public.kode_undangan enable row level security;
-- ganti kode di bawah sebelum dipakai. Tambah/nonaktifkan kode lewat tabel ini.
insert into public.kode_undangan(kode) values ('GANTI-KODE-INI') on conflict do nothing;

-- Pemeriksaan cepat dari formulir pendaftaran (hanya mengembalikan benar/salah)
create or replace function public.cek_kode_guru(kode text)
returns boolean language sql security definer set search_path = public as $$
  select exists(select 1 from public.kode_undangan k where k.aktif and k.kode = cek_kode_guru.kode);
$$;
grant execute on function public.cek_kode_guru(text) to anon, authenticated;

-- 2. Pembuatan profil: peran guru HANYA jika kode undangan benar (dicek di server)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare r text := 'siswa'; kd text := coalesce(new.raw_user_meta_data->>'kode_guru','');
begin
  if kd <> '' then
    if exists(select 1 from public.kode_undangan k where k.aktif and k.kode = kd) then r := 'guru';
    else raise exception 'Kode undangan guru tidak valid';
    end if;
  end if;
  insert into public.profiles(id, nama, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'nama',''), r)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. Modul tambahan buatan guru
create table if not exists public.modul_kustom (
  id uuid primary key default gen_random_uuid(),
  judul text not null check (char_length(judul) between 3 and 100),
  tujuan text check (char_length(tujuan) <= 300),
  segmen jsonb not null default '[]'::jsonb,
  rangkuman text check (char_length(rangkuman) <= 400),
  foto text,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.modul_kustom enable row level security;

create policy "modul dibaca semua" on public.modul_kustom for select to anon, authenticated using (true);
create policy "guru menambah modul" on public.modul_kustom for insert to authenticated
  with check (created_by = auth.uid() and exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'guru'));
create policy "guru mengubah modulnya" on public.modul_kustom for update to authenticated
  using (created_by = auth.uid() and exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'guru'))
  with check (created_by = auth.uid());
create policy "guru menghapus modulnya" on public.modul_kustom for delete to authenticated
  using (created_by = auth.uid() and exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'guru'));

-- 4. Forum dan progres memakai nomor modul; jika schema lama membatasi 1 sampai 7, longgarkan:
alter table public.komentar drop constraint if exists komentar_modul_check;
alter table public.module_progress drop constraint if exists module_progress_modul_check;
