
-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  avatar_url text,
  primary_goal text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Questions
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  category text not null check (category in ('behavioral','technical','hr','leadership','pm')),
  difficulty text not null default 'medium' check (difficulty in ('easy','medium','hard')),
  job_type text not null default 'general',
  hint text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.questions enable row level security;
create policy "questions_select_authed" on public.questions for select to authenticated using (is_active = true);
create index questions_category_idx on public.questions(category, difficulty, is_active);

-- Sessions
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null default 'single' check (mode in ('single','mock_interview')),
  status text not null default 'in_progress' check (status in ('in_progress','completed','abandoned')),
  question_count int not null default 1,
  avg_clarity numeric,
  avg_confidence numeric,
  avg_relevance numeric,
  avg_filler numeric,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);
alter table public.sessions enable row level security;
create policy "sessions_select_own" on public.sessions for select using (auth.uid() = user_id);
create policy "sessions_insert_own" on public.sessions for insert with check (auth.uid() = user_id);
create policy "sessions_update_own" on public.sessions for update using (auth.uid() = user_id);
create index sessions_user_idx on public.sessions(user_id, started_at desc);

-- Answers
create table public.answers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  transcript text,
  recording_duration_seconds int,
  clarity_score numeric,
  confidence_score numeric,
  relevance_score numeric,
  filler_score numeric,
  clarity_reason text,
  confidence_reason text,
  relevance_reason text,
  filler_reason text,
  filler_word_count int default 0,
  filler_word_list jsonb default '[]'::jsonb,
  what_did_well text,
  what_to_improve text,
  pro_tip text,
  model_answer text,
  feedback_helpful boolean,
  created_at timestamptz not null default now()
);
alter table public.answers enable row level security;
create policy "answers_select_own" on public.answers for select using (auth.uid() = user_id);
create policy "answers_insert_own" on public.answers for insert with check (auth.uid() = user_id);
create policy "answers_update_own" on public.answers for update using (auth.uid() = user_id);
create index answers_user_idx on public.answers(user_id, created_at desc);
create index answers_session_idx on public.answers(session_id);

-- Seed questions
insert into public.questions (text, category, difficulty, job_type, hint) values
('Tell me about yourself.', 'hr', 'easy', 'general', 'Keep it under 90 seconds. Present → Past → Future.'),
('Why are you interested in this role?', 'hr', 'easy', 'general', 'Connect company mission to your skills.'),
('Where do you see yourself in five years?', 'hr', 'medium', 'general', 'Show ambition aligned with the role.'),
('Why are you leaving your current job?', 'hr', 'medium', 'general', 'Stay positive — focus on growth, not grievances.'),
('What are your greatest strengths?', 'hr', 'easy', 'general', 'Pick 2-3 backed with concrete examples.'),
('What is your biggest weakness?', 'hr', 'medium', 'general', 'Pick a real weakness with how you mitigate it.'),
('Tell me about a time you failed.', 'behavioral', 'medium', 'general', 'Use STAR. Focus on what you learned.'),
('Describe a conflict with a coworker and how you resolved it.', 'behavioral', 'medium', 'general', 'STAR — emphasize empathy and outcome.'),
('Tell me about a time you led a project.', 'behavioral', 'medium', 'general', 'Quantify scope and impact.'),
('Describe a time you had to make a decision with incomplete information.', 'behavioral', 'hard', 'general', 'Show how you weighed trade-offs.'),
('Tell me about a time you received critical feedback.', 'behavioral', 'medium', 'general', 'Show coachability and action taken.'),
('Describe your most challenging project.', 'behavioral', 'medium', 'general', 'Pick one with measurable outcomes.'),
('Tell me about a time you missed a deadline.', 'behavioral', 'hard', 'general', 'Own it. Explain what you changed.'),
('Tell me about a time you went above and beyond.', 'behavioral', 'easy', 'general', null),
('Describe a time you disagreed with your manager.', 'behavioral', 'hard', 'general', 'Show respectful pushback and resolution.'),
('Explain object-oriented programming in simple terms.', 'technical', 'easy', 'swe', null),
('What is the difference between SQL and NoSQL?', 'technical', 'easy', 'swe', null),
('Explain how a REST API works.', 'technical', 'easy', 'swe', null),
('What is Big O notation and why does it matter?', 'technical', 'medium', 'swe', null),
('How would you design a URL shortener?', 'technical', 'hard', 'swe', 'Cover storage, hashing, scale, caching.'),
('Explain the difference between TCP and UDP.', 'technical', 'medium', 'swe', null),
('What happens when you type a URL into a browser?', 'technical', 'medium', 'swe', 'DNS → TCP → HTTP → render.'),
('How do you manage underperformers on your team?', 'leadership', 'medium', 'general', null),
('Describe your leadership style.', 'leadership', 'easy', 'general', null),
('How do you motivate a disengaged team?', 'leadership', 'medium', 'general', null),
('Tell me about a time you had to deliver bad news.', 'leadership', 'hard', 'general', null),
('How do you handle hiring decisions?', 'leadership', 'medium', 'general', null),
('How do you prioritize features on a product roadmap?', 'pm', 'medium', 'pm', 'Mention frameworks like RICE or impact/effort.'),
('How would you improve our product?', 'pm', 'medium', 'pm', 'Pick one focused area with rationale.'),
('Tell me about a product you love and why.', 'pm', 'easy', 'pm', null),
('How do you measure the success of a new feature?', 'pm', 'medium', 'pm', 'Mention leading vs lagging indicators.'),
('Walk me through how you would launch a new product.', 'pm', 'hard', 'pm', null),
('How do you say no to a stakeholder?', 'pm', 'medium', 'pm', null);
