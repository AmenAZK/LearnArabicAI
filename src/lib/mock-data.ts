import { Profile, Word, Group, GroupMember } from './types';

// ── Mock Users ──
export const MOCK_USERS: Profile[] = [
  { id: '1', name: 'Omar', email: 'omar@test.com', avatar_url: '', created_at: '2024-01-01' },
  { id: '2', name: 'Layla', email: 'layla@test.com', avatar_url: '', created_at: '2024-01-01' },
  { id: '3', name: 'Zaid', email: 'zaid@test.com', avatar_url: '', created_at: '2024-01-01' },
  { id: '4', name: 'Sara', email: 'sara@test.com', avatar_url: '', created_at: '2024-01-01' },
  { id: '5', name: 'Yasmine', email: 'yasmine@test.com', avatar_url: '', created_at: '2024-01-01' },
  { id: '6', name: 'Karim', email: 'karim@test.com', avatar_url: '', created_at: '2024-01-01' },
  { id: '7', name: 'Fatima', email: 'fatima@test.com', avatar_url: '', created_at: '2024-01-01' },
  { id: '8', name: 'Amine', email: 'amine@test.com', avatar_url: '', created_at: '2024-01-01' },
];

// ── Mock Groups ──
export const MOCK_GROUPS: Group[] = [
  { id: 'g1', name: 'Groupe Public - Arabe', is_private: false, invite_code: 'PUBLIC01', created_by: '1', created_at: '2024-01-01' },
  { id: 'g2', name: 'Littérature Moderne', is_private: true, invite_code: 'AR-9921', created_by: '1', created_at: '2024-02-01' },
  { id: 'g3', name: 'Terminologie Juridique', is_private: true, invite_code: 'JUR-445', created_by: '2', created_at: '2024-02-15' },
  { id: 'g4', name: 'Poésie Classique', is_private: true, invite_code: 'POE-112', created_by: '3', created_at: '2024-03-01' },
];

// ── Mock Words ──
const today = new Date().toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0];

export const MOCK_WORDS: Word[] = [
  // Today
  { id: 'w1', arabic_word: 'بصيرة', meaning: 'Perspicacité / Discernement', user_id: '1', group_id: 'g1', date_added: today, profiles: MOCK_USERS[0] },
  { id: 'w2', arabic_word: 'أمل', meaning: 'Espoir', user_id: '1', group_id: 'g1', date_added: today, profiles: MOCK_USERS[0] },
  { id: 'w3', arabic_word: 'سلام', meaning: 'Paix', user_id: '1', group_id: 'g1', date_added: today, profiles: MOCK_USERS[0] },
  // Yesterday
  { id: 'w4', arabic_word: 'قوة', meaning: 'Force', user_id: '4', group_id: 'g1', date_added: yesterday, profiles: MOCK_USERS[3] },
  { id: 'w5', arabic_word: 'شجاعة', meaning: 'Courage', user_id: '4', group_id: 'g1', date_added: yesterday, profiles: MOCK_USERS[3] },
  { id: 'w6', arabic_word: 'صبر', meaning: 'Patience', user_id: '4', group_id: 'g1', date_added: yesterday, profiles: MOCK_USERS[3] },
  // Two days ago
  { id: 'w7', arabic_word: 'نور', meaning: 'Lumière', user_id: '5', group_id: 'g1', date_added: twoDaysAgo, profiles: MOCK_USERS[4] },
  { id: 'w8', arabic_word: 'حكمة', meaning: 'Sagesse', user_id: '5', group_id: 'g1', date_added: twoDaysAgo, profiles: MOCK_USERS[4] },
  { id: 'w9', arabic_word: 'عدل', meaning: 'Justice', user_id: '5', group_id: 'g1', date_added: twoDaysAgo, profiles: MOCK_USERS[4] },
  // More words for quiz
  { id: 'w10', arabic_word: 'مثابرة', meaning: 'Persévérance', user_id: '2', group_id: 'g1', date_added: '2024-03-25', profiles: MOCK_USERS[1] },
  { id: 'w11', arabic_word: 'تحدّي', meaning: 'Défi', user_id: '3', group_id: 'g1', date_added: '2024-03-26', profiles: MOCK_USERS[2] },
  { id: 'w12', arabic_word: 'إبداع', meaning: 'Créativité', user_id: '6', group_id: 'g1', date_added: '2024-03-27', profiles: MOCK_USERS[5] },
  { id: 'w13', arabic_word: 'إيمان', meaning: 'Foi', user_id: '7', group_id: 'g1', date_added: '2024-03-28', profiles: MOCK_USERS[6] },
  { id: 'w14', arabic_word: 'رحمة', meaning: 'Miséricorde', user_id: '8', group_id: 'g1', date_added: '2024-03-29', profiles: MOCK_USERS[7] },
  { id: 'w15', arabic_word: 'توبة', meaning: 'Repentir', user_id: '1', group_id: 'g1', date_added: '2024-03-30', profiles: MOCK_USERS[0] },
];

// ── Helper: get today's assigned contributor ──
export function getTodayContributor(groupId: string, members: Profile[]): Profile {
  if (members.length === 0) return MOCK_USERS[0];
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const index = dayOfYear % members.length;
  return members[index];
}

// ── Helper: get streak for a user ──
export function getUserStreak(userId: string, words: Word[]): number {
  const userWords = words
    .filter(w => w.user_id === userId)
    .map(w => w.date_added)
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort()
    .reverse();

  if (userWords.length === 0) return 0;
  let streak = 1;
  for (let i = 0; i < userWords.length - 1; i++) {
    const current = new Date(userWords[i]);
    const prev = new Date(userWords[i + 1]);
    const diff = (current.getTime() - prev.getTime()) / 86400000;
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}

// ── Helper: group words by date ──
export function groupWordsByDate(words: Word[]): Record<string, Word[]> {
  const grouped: Record<string, Word[]> = {};
  for (const word of words) {
    if (!grouped[word.date_added]) {
      grouped[word.date_added] = [];
    }
    grouped[word.date_added].push(word);
  }
  return grouped;
}

// ── Helper: format date in French ──
export function formatDateFr(dateStr: string): string {
  const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const d = new Date(dateStr);
  return `${d.getDate()} ${months[d.getMonth()]}`;
}
