export type Profile = {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  created_at: string;
};

export type Group = {
  id: string;
  name: string;
  is_private: boolean;
  invite_code: string;
  created_by: string;
  created_at: string;
};

export type GroupMember = {
  user_id: string;
  group_id: string;
  joined_at: string;
  profiles?: Profile;
};

export type Word = {
  id: string;
  arabic_word: string;
  meaning: string;
  user_id: string;
  group_id: string;
  date_added: string;
  profiles?: Profile;
};

export type QuizQuestion = {
  word: Word;
  options?: string[];
  userAnswer?: string;
  isCorrect?: boolean;
};

export type QuizResult = {
  totalQuestions: number;
  correctAnswers: number;
  score: number;
  missedWords: QuizQuestion[];
};
