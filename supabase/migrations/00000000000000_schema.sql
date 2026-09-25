-- SuthSpark Initial Schema

-- Enable necessary extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto"; -- For optional field encryption if needed at DB level

-- 1. PROFILES
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  first_name text not null,
  age integer not null check (age >= 18),
  gender text not null,
  preference text not null,
  location text not null,
  bio text check (char_length(bio) <= 300),
  conversation_starter text,
  is_verified boolean default false,
  verified_at timestamp with time zone,
  is_paused boolean default false,
  is_hidden boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- 2. PHOTOS (2 to 6 allowed per user)
create table public.photos (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  storage_path text not null,
  position integer not null,
  created_at timestamp with time zone default now(),
  unique(user_id, position)
);

-- 3. INTERESTS
create table public.interests (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  interest text not null,
  created_at timestamp with time zone default now()
);

-- 4. SWIPES
create table public.swipes (
  id uuid default uuid_generate_v4() primary key,
  swiper_id uuid references public.profiles(id) on delete cascade not null,
  swiped_id uuid references public.profiles(id) on delete cascade not null,
  action text not null check (action in ('spark', 'pass')),
  created_at timestamp with time zone default now(),
  unique(swiper_id, swiped_id)
);

create table if not exists public.matches (
  id uuid default uuid_generate_v4() primary key,
  user1_id uuid references public.profiles(id) on delete cascade not null,
  user2_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamp with time zone default now()
);
create unique index if not exists idx_unique_matches on public.matches(least(user1_id, user2_id), greatest(user1_id, user2_id));

-- 6. MESSAGES
create table public.messages (
  id uuid default uuid_generate_v4() primary key,
  match_id uuid references public.matches(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  is_read boolean default false,
  created_at timestamp with time zone default now()
);

-- 7. BLOCKS
create table public.blocks (
  id uuid default uuid_generate_v4() primary key,
  blocker_id uuid references public.profiles(id) on delete cascade not null,
  blocked_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamp with time zone default now(),
  unique(blocker_id, blocked_id)
);

-- 8. REPORTS
create table public.reports (
  id uuid default uuid_generate_v4() primary key,
  reporter_id uuid references public.profiles(id) on delete cascade not null,
  reported_id uuid references public.profiles(id) on delete cascade not null,
  reason text not null,
  status text default 'pending' check (status in ('pending', 'reviewed', 'action_taken')),
  created_at timestamp with time zone default now()
);

-- 9. CONSENTS
create table public.consents (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null,
  version text not null,
  timestamp timestamp with time zone default now()
);

-- 10. VERIFICATION REQUESTS
create table public.verification_requests (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  status text default 'pending' check (status in ('pending', 'approved', 'rejected', 'reupload_requested')),
  id_front_path text not null,
  id_back_path text not null,
  selfie_path text not null,
  instagram_handle text not null,
  reviewer_id uuid references auth.users,
  reviewed_at timestamp with time zone,
  reject_reason text,
  docs_deleted_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

-- 11. OPTIONAL SENSITIVE FIELDS
create table public.optional_sensitive_fields (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  field_name text not null,
  field_value text not null, -- App level encrypted
  visibility text default 'hidden' check (visibility in ('hidden', 'matches_only', 'public')),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  unique(user_id, field_name)
);

-- 12. ADMIN ROLES
create table public.admin_roles (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  role text not null check (role in ('superadmin', 'moderator')),
  created_at timestamp with time zone default now(),
  unique(user_id)
);

-- 13. ADMIN AUDIT LOG
create table public.admin_audit_log (
  id uuid default uuid_generate_v4() primary key,
  admin_id uuid references auth.users not null,
  action text not null,
  target_user_id uuid,
  details jsonb,
  created_at timestamp with time zone default now()
);


-- TRIGGERS
-- Trigger to auto-create match on reciprocal spark
create or replace function check_reciprocal_spark()
returns trigger as $$
begin
  if new.action = 'spark' then
    if exists (
      select 1 from public.swipes 
      where swiper_id = new.swiped_id 
      and swiped_id = new.swiper_id 
      and action = 'spark'
    ) then
      insert into public.matches (user1_id, user2_id)
      values (least(new.swiper_id, new.swiped_id), greatest(new.swiper_id, new.swiped_id))
      on conflict do nothing;
    end if;
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_check_reciprocal_spark
after insert on public.swipes
for each row execute function check_reciprocal_spark();


-- ROW LEVEL SECURITY (RLS)

-- Profiles
alter table public.profiles enable row level security;
create policy "Profiles viewable by self or if verified and public or if matched" on public.profiles
  for select using (
    auth.uid() = id 
    or (is_verified = true and is_hidden = false and is_paused = false)
    or exists (
      select 1 from public.matches 
      where (user1_id = auth.uid() and user2_id = profiles.id) 
         or (user2_id = auth.uid() and user1_id = profiles.id)
    )
  );
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);
create policy "Users can delete own profile" on public.profiles
  for delete using (auth.uid() = id);

-- Photos
alter table public.photos enable row level security;
create policy "Photos viewable based on profile rules" on public.photos
  for select using (
    user_id = auth.uid()
    or exists (select 1 from public.profiles where id = photos.user_id and is_verified = true and is_hidden = false)
    or exists (
      select 1 from public.matches 
      where (user1_id = auth.uid() and user2_id = photos.user_id) 
         or (user2_id = auth.uid() and user1_id = photos.user_id)
    )
  );
create policy "Users can manage own photos" on public.photos
  for all using (auth.uid() = user_id);

-- Interests
alter table public.interests enable row level security;
create policy "Interests viewable by everyone" on public.interests
  for select using (true);
create policy "Users can manage own interests" on public.interests
  for all using (auth.uid() = user_id);

-- Swipes
alter table public.swipes enable row level security;
create policy "Users can insert own swipes" on public.swipes
  for insert with check (auth.uid() = swiper_id);
create policy "Users can see own swipes" on public.swipes
  for select using (auth.uid() = swiper_id);
create policy "Users can delete own swipes" on public.swipes
  for delete using (auth.uid() = swiper_id);

-- Matches
alter table public.matches enable row level security;
create policy "Users can see own matches" on public.matches
  for select using (auth.uid() = user1_id or auth.uid() = user2_id);
create policy "Users can delete own matches" on public.matches
  for delete using (auth.uid() = user1_id or auth.uid() = user2_id);

-- Messages
alter table public.messages enable row level security;
create policy "Users can read match messages" on public.messages
  for select using (
    exists (
      select 1 from public.matches 
      where id = match_id and (user1_id = auth.uid() or user2_id = auth.uid())
    )
  );
create policy "Users can insert match messages" on public.messages
  for insert with check (
    sender_id = auth.uid() and 
    exists (
      select 1 from public.matches 
      where id = match_id and (user1_id = auth.uid() or user2_id = auth.uid())
    )
  );
create policy "Users can update match messages" on public.messages
  for update using (
    exists (
      select 1 from public.matches 
      where id = match_id and (user1_id = auth.uid() or user2_id = auth.uid())
    )
  );

-- Blocks
alter table public.blocks enable row level security;
create policy "Users can manage own blocks" on public.blocks
  for all using (auth.uid() = blocker_id);

-- Reports
alter table public.reports enable row level security;
create policy "Users can insert reports" on public.reports
  for insert with check (auth.uid() = reporter_id);

-- Consents
alter table public.consents enable row level security;
create policy "Users can manage own consents" on public.consents
  for all using (auth.uid() = user_id);

-- Verification Requests
alter table public.verification_requests enable row level security;
create policy "Users can see own requests" on public.verification_requests
  for select using (auth.uid() = user_id);
create policy "Users can insert own requests" on public.verification_requests
  for insert with check (auth.uid() = user_id);
create policy "Users can update own requests" on public.verification_requests
  for update using (auth.uid() = user_id);

-- STORAGE BUCKETS CONFIGURATION
insert into storage.buckets (id, name, public) 
values ('public_photos', 'public_photos', true), ('verification_docs', 'verification_docs', false)
on conflict (id) do update set public = excluded.public;

-- Storage Policies
create policy "Public photos viewable by anyone" on storage.objects
  for select using (bucket_id = 'public_photos');

create policy "Users can upload own photos" on storage.objects
  for insert with check (bucket_id = 'public_photos' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can update own photos" on storage.objects
  for update using (bucket_id = 'public_photos' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can delete own photos" on storage.objects
  for delete using (bucket_id = 'public_photos' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can upload own verification docs" on storage.objects
  for insert with check (bucket_id = 'verification_docs' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can read own verification docs" on storage.objects
  for select using (bucket_id = 'verification_docs' and auth.uid()::text = (storage.foldername(name))[1]);

-- REALTIME REPLICATION
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.matches;

-- INDEXES
create index if not exists idx_profiles_discover on public.profiles(location, preference, age, is_verified) 
  where is_verified = true and is_hidden = false and is_paused = false;
create index if not exists idx_swipes_discover on public.swipes(swiper_id, swiped_id);
create index if not exists idx_matches_users on public.matches(user1_id, user2_id);
create index if not exists idx_messages_match on public.messages(match_id, created_at desc);

-- SCHEDULED JOB (Requires pg_cron extension, usually managed in Supabase dashboard)
-- Delete verification images after 7 days
-- This is a placeholder for the concept. In Supabase, you'd typically use pg_cron or an Edge Function.
/*
select cron.schedule(
  'delete-old-verifications',
  '0 0 * * *', -- Every day at midnight
  $$
    update public.verification_requests
    set 
      id_front_path = 'DELETED',
      id_back_path = 'DELETED',
      selfie_path = 'DELETED',
      docs_deleted_at = now()
    where 
      status in ('approved', 'rejected') 
      and reviewed_at < now() - interval '7 days'
      and docs_deleted_at is null;
  $$
);
*/
