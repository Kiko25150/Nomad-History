create extension if not exists pgcrypto;

create table if not exists public.historical_figures (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_mn text not null,
  name_en text not null,
  title_mn text,
  title_en text,
  period text,
  summary_mn text,
  summary_en text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.historical_figures enable row level security;

create policy "Historical figures are readable by everyone"
  on public.historical_figures for select
  using (true);

insert into public.historical_figures
  (slug, name_mn, name_en, title_mn, title_en, period, summary_mn, summary_en, sort_order)
values
  ('modun-chanyu', 'Модун шаньюй', 'Modu Chanyu', 'Хүннүгийн шаньюй', 'Xiongnu Chanyu', 'МЭӨ 209 — 174', 'Хүннү гүрнийг нэгтгэн хүчирхэгжүүлсэн их хаан.', 'The ruler who unified and strengthened the Xiongnu confederation.', 1),
  ('laoshang-chanyu', 'Лаошан шаньюй', 'Laoshang Chanyu', 'Хүннүгийн шаньюй', 'Xiongnu Chanyu', 'МЭӨ 174 — 160', 'Хүннүгийн нөлөөг Төв Азид тэлсэн хаан.', 'A ruler who expanded Xiongnu influence across Central Asia.', 2),
  ('zhizhi-chanyu', 'Жижи шаньюй', 'Zhizhi Chanyu', 'Хүннүгийн шаньюй', 'Xiongnu Chanyu', 'МЭӨ 56 — 36', 'Баруун зүгт нүүдэллэн хүчирхэг төв байгуулсан удирдагч.', 'A leader who moved west and established a powerful center.', 3)
on conflict (slug) do nothing;
