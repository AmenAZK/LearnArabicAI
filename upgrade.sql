-- 1. Create the new Spaced Repetition Stats table
CREATE TABLE IF NOT EXISTS student_word_stats (
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  word_id UUID REFERENCES words(id) ON DELETE CASCADE,
  correct_count INT DEFAULT 0,
  incorrect_count INT DEFAULT 0,
  last_reviewed_at TIMESTAMPTZ,
  next_review_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, word_id)
);

ALTER TABLE student_word_stats ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own stats" ON student_word_stats;
CREATE POLICY "Users can view their own stats" ON student_word_stats
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own stats" ON student_word_stats;
CREATE POLICY "Users can update their own stats" ON student_word_stats
  FOR ALL USING (auth.uid() = user_id);

-- 2. Add new columns safely to existing tables
ALTER TABLE groups 
  ADD COLUMN IF NOT EXISTS active_contributor_id UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS streak_count INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_upload_date DATE;

ALTER TABLE words 
  ADD COLUMN IF NOT EXISTS ayah_context TEXT,
  ADD COLUMN IF NOT EXISTS root_word TEXT;

-- 3. Replace the old Words policies to allow "Solo Sanctum" words (group_id = NULL)
DROP POLICY IF EXISTS "Words are viewable by group members" ON words;
DROP POLICY IF EXISTS "Words are viewable by group members or owner" ON words;
CREATE POLICY "Words are viewable by group members or owner" ON words
  FOR SELECT USING (
    (group_id IS NULL AND auth.uid() = user_id) OR
    group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Users can add words to their groups" ON words;
DROP POLICY IF EXISTS "Users can add words" ON words;
CREATE POLICY "Users can add words" ON words
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    (group_id IS NULL OR group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()))
  );
