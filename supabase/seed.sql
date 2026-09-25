-- =========================================================
-- SuthSpark Production Seed Data
-- Run this in the Supabase SQL Editor after running the schema
-- =========================================================

-- 1. Create Verified Demo Users in auth.users
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values 
  (
    '11111111-1111-1111-1111-111111111111', 
    '00000000-0000-0000-0000-000000000000', 
    'authenticated', 
    'authenticated', 
    'ananya.sharma@example.com', 
    crypt('demo123456', gen_salt('bf')), 
    now(), 
    '{"provider":"email","providers":["email"]}', 
    '{"first_name":"Ananya"}', 
    now(), 
    now()
  ),
  (
    '22222222-2222-2222-2222-222222222222', 
    '00000000-0000-0000-0000-000000000000', 
    'authenticated', 
    'authenticated', 
    'rohit.verma@example.com', 
    crypt('demo123456', gen_salt('bf')), 
    now(), 
    '{"provider":"email","providers":["email"]}', 
    '{"first_name":"Rohit"}', 
    now(), 
    now()
  ),
  (
    '33333333-3333-3333-3333-333333333333', 
    '00000000-0000-0000-0000-000000000000', 
    'authenticated', 
    'authenticated', 
    'tanya.sen@example.com', 
    crypt('demo123456', gen_salt('bf')), 
    now(), 
    '{"provider":"email","providers":["email"]}', 
    '{"first_name":"Tanya"}', 
    now(), 
    now()
  ),
  (
    '44444444-4444-4444-4444-444444444444', 
    '00000000-0000-0000-0000-000000000000', 
    'authenticated', 
    'authenticated', 
    'arjun.mehta@example.com', 
    crypt('demo123456', gen_salt('bf')), 
    now(), 
    '{"provider":"email","providers":["email"]}', 
    '{"first_name":"Arjun"}', 
    now(), 
    now()
  ),
  (
    '55555555-5555-5555-5555-555555555555', 
    '00000000-0000-0000-0000-000000000000', 
    'authenticated', 
    'authenticated', 
    'diya.nair@example.com', 
    crypt('demo123456', gen_salt('bf')), 
    now(), 
    '{"provider":"email","providers":["email"]}', 
    '{"first_name":"Diya"}', 
    now(), 
    now()
  ),
  (
    '66666666-6666-6666-6666-666666666666', 
    '00000000-0000-0000-0000-000000000000', 
    'authenticated', 
    'authenticated', 
    'kabir.deshmukh@example.com', 
    crypt('demo123456', gen_salt('bf')), 
    now(), 
    '{"provider":"email","providers":["email"]}', 
    '{"first_name":"Kabir"}', 
    now(), 
    now()
  )
on conflict (id) do nothing;


-- 2. Insert Profiles
insert into public.profiles (id, first_name, age, gender, preference, location, bio, conversation_starter, is_verified, verified_at, is_paused, is_hidden)
values
  (
    '11111111-1111-1111-1111-111111111111', 
    'Ananya', 
    24, 
    'woman', 
    'everyone', 
    'Mumbai (Malad)', 
    'UX Designer obsessed with iced filter coffee, indie playlists, and finding the quietest cafeteria corner during night shifts.', 
    'Best coffee spot near the office? Tell me and I’ll treat you.', 
    true, 
    now(), 
    false, 
    false
  ),
  (
    '22222222-2222-2222-2222-222222222222', 
    'Rohit', 
    26, 
    'man', 
    'women', 
    'Navi Mumbai (Airoli)', 
    'Cloud engineer. When I’m not debugging production pipelines, I’m probably planning a weekend ride to Lonavala.', 
    'What’s your go-to track when you need to focus on a deadline?', 
    true, 
    now(), 
    false, 
    false
  ),
  (
    '33333333-3333-3333-3333-333333333333', 
    'Tanya', 
    25, 
    'woman', 
    'men', 
    'Bangalore (Whitefield)', 
    'People Ops by day, board-game enthusiast by night. Always down for spontaneous street food adventures.', 
    'Catan or Monopoly? Choose wisely.', 
    true, 
    now(), 
    false, 
    false
  ),
  (
    '44444444-4444-4444-4444-444444444444', 
    'Arjun', 
    27, 
    'man', 
    'everyone', 
    'Gurugram (Cyber City)', 
    'Senior Analyst. Tennis on Saturdays, pottery on Sundays. Believer in great work-life harmony.', 
    'What was the highlight of your week so far?', 
    true, 
    now(), 
    false, 
    false
  ),
  (
    '55555555-5555-5555-5555-555555555555', 
    'Diya', 
    23, 
    'woman', 
    'everyone', 
    'Chennai (OMR)', 
    'Customer Success specialist. Passionate about photography, anime marathons, and beach sunsets after work.', 
    'Favorite anime of all time? Let’s debate.', 
    true, 
    now(), 
    false, 
    false
  ),
  (
    '66666666-6666-6666-6666-666666666666', 
    'Kabir', 
    28, 
    'man', 
    'women', 
    'Hyderabad (Hitec City)', 
    'Solutions architect. Biryani connoisseur. Passionate about fitness, dogs, and late evening acoustic guitar jams.', 
    'Ask me my definitive ranking of Hyderabad biryani places.', 
    true, 
    now(), 
    false, 
    false
  )
on conflict (id) do update set
  first_name = excluded.first_name,
  age = excluded.age,
  location = excluded.location,
  bio = excluded.bio,
  conversation_starter = excluded.conversation_starter,
  is_verified = true;


-- 3. Insert Photos
delete from public.photos where user_id in (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555',
  '66666666-6666-6666-6666-666666666666'
);

insert into public.photos (user_id, storage_path, position) values
  ('11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&q=80', 1),
  ('11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&q=80', 2),
  ('22222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80', 1),
  ('22222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&q=80', 2),
  ('33333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&q=80', 1),
  ('44444444-4444-4444-4444-444444444444', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&q=80', 1),
  ('55555555-5555-5555-5555-555555555555', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&q=80', 1),
  ('66666666-6666-6666-6666-666666666666', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&q=80', 1);


-- 4. Insert Interests
delete from public.interests where user_id in (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555',
  '66666666-6666-6666-6666-666666666666'
);

insert into public.interests (user_id, interest) values
  ('11111111-1111-1111-1111-111111111111', 'Coffee'),
  ('11111111-1111-1111-1111-111111111111', 'Design'),
  ('11111111-1111-1111-1111-111111111111', 'Indie Music'),
  ('22222222-2222-2222-2222-222222222222', 'Road Trips'),
  ('22222222-2222-2222-2222-222222222222', 'Coding'),
  ('22222222-2222-2222-2222-222222222222', 'Fitness'),
  ('33333333-3333-3333-3333-333333333333', 'Board Games'),
  ('33333333-3333-3333-3333-333333333333', 'Street Food'),
  ('33333333-3333-3333-3333-333333333333', 'Reading'),
  ('44444444-4444-4444-4444-444444444444', 'Tennis'),
  ('44444444-4444-4444-4444-444444444444', 'Pottery'),
  ('44444444-4444-4444-4444-444444444444', 'Travel'),
  ('55555555-5555-5555-5555-555555555555', 'Anime'),
  ('55555555-5555-5555-5555-555555555555', 'Photography'),
  ('55555555-5555-5555-5555-555555555555', 'Beach Walks'),
  ('66666666-6666-6666-6666-666666666666', 'Biryani'),
  ('66666666-6666-6666-6666-666666666666', 'Acoustic Guitar'),
  ('66666666-6666-6666-6666-666666666666', 'Dogs');
