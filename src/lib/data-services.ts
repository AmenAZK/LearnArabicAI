import { supabase as supabaseClient } from './supabase';
export const supabase = supabaseClient;
import { Group, Word, Profile } from './types';

// ==========================================
// GROUP SERVICES (The Group Hub)
// ==========================================

export async function getUserGroups(userId: string) {
  const { data, error } = await supabase
    .from('group_members')
    .select('group_id, groups(*)')
    .eq('user_id', userId);
    
  if (error) {
    console.error('Error fetching user groups:', error);
    return [];
  }
  
  // Extract groups from the join table response
  return data.map((row: any) => row.groups as Group);
}

export async function createGroup(name: string, isPrivate: boolean, userId: string) {
  // 1. Create the group
  const { data: group, error: groupError } = await supabase
    .from('groups')
    .insert({ name, is_private: isPrivate, created_by: userId, active_contributor_id: userId })
    .select()
    .single();

  if (groupError) throw new Error(groupError.message);

  // 2. Add the creator as a member
  const { error: memberError } = await supabase
    .from('group_members')
    .insert({ user_id: userId, group_id: group.id });

  if (memberError) throw new Error(memberError.message);
  return group;
}

export async function joinGroupWithCode(code: string, userId: string) {
  const { data: group, error: findError } = await supabase
    .from('groups')
    .select('*')
    .eq('invite_code', code)
    .single();

  if (findError || !group) throw new Error('Code de groupe invalide');

  const { error: joinError } = await supabase
    .from('group_members')
    .insert({ user_id: userId, group_id: group.id });

  // 23505 is Postgres unique violation (already a member)
  if (joinError && joinError.code !== '23505') throw new Error(joinError.message);
  
  return group;
}

export async function leaveGroup(groupId: string, userId: string) {
  const { error } = await supabase
    .from('group_members')
    .delete()
    .eq('user_id', userId)
    .eq('group_id', groupId);

  if (error) throw new Error(error.message);
  return true;
}

export async function spinTheWheel(groupId: string) {
  // Get all members
  const { data: members, error } = await supabase
    .from('group_members')
    .select('user_id')
    .eq('group_id', groupId);
    
  if (error || !members || members.length === 0) return null;
  
  // Pick random
  const randomMember = members[Math.floor(Math.random() * members.length)];
  
  // Update group's active contributor
  const { error: updateError } = await supabase
    .from('groups')
    .update({ active_contributor_id: randomMember.user_id })
    .eq('id', groupId);
    
  if (updateError) throw new Error(updateError.message);
  return randomMember.user_id;
}

// ==========================================
// WORD SERVICES (Solo Sanctum & Hub)
// ==========================================

export async function addWords(words: { arabicWord: string, meaning: string, ayah?: string, root?: string }[], groupId: string | null, userId: string) {
  const inserts = words.map(w => ({
    arabic_word: w.arabicWord,
    meaning: w.meaning,
    ayah_context: w.ayah || null,
    root_word: w.root || null,
    user_id: userId,
    group_id: groupId
  }));

  const { data, error } = await supabase
    .from('words')
    .insert(inserts)
    .select();

  if (error) throw new Error(error.message);
  
  // Create default stats rows for this user and their new words so quizzes pick them up immediately
  if (data) {
    const statsInserts = data.map(word => ({
      user_id: userId,
      word_id: word.id,
      next_review_at: new Date().toISOString() // Ready for quiz immediately
    }));
    await supabase.from('student_word_stats').insert(statsInserts);
  }
  
  // If this was added to a group, update the group's streak
  if (groupId) {
    const today = new Date().toISOString().split('T')[0];
    try {
      await supabase.rpc('increment_streak_if_needed', { target_group_id: groupId, today_date: today });
    } catch {
        // Fallback if rpc isn't defined yet: just update last_upload_date
        await supabase.from('groups').update({ last_upload_date: today }).eq('id', groupId);
    }
  }
  
  return data;
}

// ==========================================
// LEARNING ENGINE (Quizzes & Spaced Repetition)
// ==========================================

// Get the words added today for a specific group
export async function getDailyGroupQuiz(groupId: string) {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase
    .from('words')
    .select('*')
    .eq('group_id', groupId)
    .eq('date_added', today);
    
  if (error) throw new Error(error.message);
  return data;
}

// Get words the user is due to review (from both solo and groups)
export async function getDueRevisionDeck(userId: string, limit: number = 15) {
  const now = new Date().toISOString();
  
  // Join the words table with the stats table to get due words
  const { data, error } = await supabase
    .from('student_word_stats')
    .select('*, words(*)')
    .eq('user_id', userId)
    .lte('next_review_at', now)
    .order('next_review_at', { ascending: true })
    .limit(limit);
    
  if (error) throw new Error(error.message);
  
  // Return just the word objects, but maybe attach the stats for display
  return data.map((row: any) => ({
     ...row.words,
     stats: { correct: row.correct_count, incorrect: row.incorrect_count }
  }));
}

// Update spaced repetition stats after answering a quiz question
export async function updateWordStats(userId: string, wordId: string, isCorrect: boolean) {
  // 1. Fetch current stats
  const { data: currentStat } = await supabase
    .from('student_word_stats')
    .select('*')
    .eq('user_id', userId)
    .eq('word_id', wordId)
    .single();
    
  const now = new Date();
  let nextReview = new Date();
  let correctCount = currentStat?.correct_count || 0;
  let incorrectCount = currentStat?.incorrect_count || 0;

  if (isCorrect) {
    correctCount++;
    // Spaced Repetition logic: Increase interval if correct
    const daysToAdd = correctCount * 2; // Simple math: 2 days, 4 days, 6 days...
    nextReview.setDate(now.getDate() + daysToAdd);
  } else {
    incorrectCount++;
    // Reset interval if incorrect (ask again tomorrow)
    nextReview.setDate(now.getDate() + 1);
  }
  
  // UPSERT stats
  const { error } = await supabase.from('student_word_stats').upsert({
    user_id: userId,
    word_id: wordId,
    correct_count: correctCount,
    incorrect_count: incorrectCount,
    last_reviewed_at: now.toISOString(),
    next_review_at: nextReview.toISOString()
  });

  if (error) console.error("Error updating stats", error);
}
