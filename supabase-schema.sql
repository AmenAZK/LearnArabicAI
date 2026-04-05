-- =============================================
-- Arab Quran Vocabulary App - Database Schema
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. Profiles table (extends Supabase Auth)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. Groups table
CREATE TABLE IF NOT EXISTS groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  is_private BOOLEAN DEFAULT false,
  invite_code TEXT UNIQUE DEFAULT substr(md5(random()::text), 1, 8),
  created_by UUID REFERENCES profiles(id),
  
  -- The Daily Ritual specific columns
  active_contributor_id UUID REFERENCES profiles(id),
  streak_count INT DEFAULT 0,
  last_upload_date DATE,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE groups ENABLE ROW LEVEL SECURITY;


-- 3. Group Members table
CREATE TABLE IF NOT EXISTS group_members (
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, group_id)
);

ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;

-- Group queries policies (moved here because they depend on group_members)
CREATE POLICY "Groups are viewable by members" ON groups
  FOR SELECT USING (
    NOT is_private OR
    id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Authenticated users can create groups" ON groups
  FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Group members policies
CREATE POLICY "Members can view group members" ON group_members
  FOR SELECT USING (
    group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can join groups" ON group_members
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave groups" ON group_members
  FOR DELETE USING (auth.uid() = user_id);

-- 4. Words table
CREATE TABLE IF NOT EXISTS words (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  arabic_word TEXT NOT NULL,
  meaning TEXT NOT NULL,
  
  -- Enrichment (The Quranic Touch)
  ayah_context TEXT,
  root_word TEXT,
  
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE, -- If NULL, this is a "Solo Sanctum" word
  
  date_added DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Student Revision Stats (For Quizzes & Spaced Repetition)
CREATE TABLE IF NOT EXISTS student_word_stats (
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  word_id UUID REFERENCES words(id) ON DELETE CASCADE,
  correct_count INT DEFAULT 0,
  incorrect_count INT DEFAULT 0,
  last_reviewed_at TIMESTAMPTZ,
  next_review_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, word_id)
);

ALTER TABLE words ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_word_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Words are viewable by group members or owner" ON words
  FOR SELECT USING (
    (group_id IS NULL AND auth.uid() = user_id) OR
    group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can add words" ON words
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    (group_id IS NULL OR group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()))
  );

-- Student Stats policies
CREATE POLICY "Users can view their own stats" ON student_word_stats
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own stats" ON student_word_stats
  FOR ALL USING (auth.uid() = user_id);

-- 6. Schema Upgrade Script (Run safely on existing tables)
ALTER TABLE groups 
  ADD COLUMN IF NOT EXISTS active_contributor_id UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS streak_count INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_upload_date DATE;

ALTER TABLE words 
  ADD COLUMN IF NOT EXISTS ayah_context TEXT,
  ADD COLUMN IF NOT EXISTS root_word TEXT;

-- No word limit enforced - users can add as many words as they want

-- Create a default public group
INSERT INTO groups (name, is_private, invite_code)
VALUES ('Groupe Public - Arabe', false, 'PUBLIC01')
ON CONFLICT DO NOTHING;
