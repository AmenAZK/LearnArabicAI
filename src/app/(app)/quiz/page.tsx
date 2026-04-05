'use client';

import { useState, useMemo } from 'react';
import { MOCK_WORDS, MOCK_USERS } from '@/lib/mock-data';
import { useAuth } from '@/context/AuthContext';
import { Word, QuizResult } from '@/lib/types';

type QuizState = 'setup' | 'active' | 'results';
type WordSource = 'all' | 'mine' | string; // string = specific user ID

export default function QuizPage() {
  const { user } = useAuth();
  const [quizState, setQuizState] = useState<QuizState>('setup');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [wordSource, setWordSource] = useState<WordSource>('all');
  const [quizWords, setQuizWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [answers, setAnswers] = useState<{ word: Word; answer: string; correct: boolean }[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const allWords = MOCK_WORDS;

  // Count of words per source
  const myWordsCount = allWords.filter(w => w.user_id === user?.id).length;

  const startQuiz = () => {
    // Filter words by source
    let filtered = allWords;
    if (wordSource === 'mine') {
      filtered = allWords.filter(w => w.user_id === user?.id);
    } else if (wordSource !== 'all') {
      filtered = allWords.filter(w => w.user_id === wordSource);
    }
    // Filter by date range
    if (startDate && endDate) {
      filtered = filtered.filter(w => w.date_added >= startDate && w.date_added <= endDate);
    }
    if (filtered.length === 0) {
      filtered = allWords;
    }
    // Shuffle
    const shuffled = [...filtered].sort(() => Math.random() - 0.5).slice(0, 10);
    setQuizWords(shuffled);
    setCurrentIndex(0);
    setAnswers([]);
    setUserAnswer('');
    setShowFeedback(false);
    setQuizState('active');
  };

  const currentWord = quizWords[currentIndex];
  const progress = quizWords.length > 0 ? ((currentIndex) / quizWords.length) * 100 : 0;

  const checkAnswer = () => {
    if (!currentWord || !userAnswer.trim()) return;

    const correct = userAnswer.trim().toLowerCase() === currentWord.meaning.toLowerCase() ||
      currentWord.meaning.toLowerCase().includes(userAnswer.trim().toLowerCase());

    setIsCorrect(correct);
    setShowFeedback(true);
    setAnswers(prev => [...prev, { word: currentWord, answer: userAnswer, correct }]);

    setTimeout(() => {
      setShowFeedback(false);
      setUserAnswer('');
      if (currentIndex < quizWords.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        setQuizState('results');
      }
    }, 1500);
  };

  const results: QuizResult | null = useMemo(() => {
    if (quizState !== 'results') return null;
    const correct = answers.filter(a => a.correct).length;
    return {
      totalQuestions: answers.length,
      correctAnswers: correct,
      score: Math.round((correct / answers.length) * 100),
      missedWords: answers.filter(a => !a.correct).map(a => ({
        word: a.word,
        userAnswer: a.answer,
        isCorrect: false,
      })),
    };
  }, [quizState, answers]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !showFeedback) {
      checkAnswer();
    }
  };

  return (
    <div className="animate-fade-in max-w-5xl mx-auto">
      {/* ── SETUP STATE ── */}
      {quizState === 'setup' && (
        <>
          <section className="mb-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="max-w-xl">
                <h1 className="font-headline text-5xl font-extrabold text-on-surface tracking-tight mb-4">
                  Maîtrise Quotidienne
                </h1>
                <p className="text-on-surface-variant text-lg leading-relaxed">
                  Sélectionnez votre période de révision pour générer une session concentrée à partir de votre vocabulaire récent.
                </p>
              </div>

              {/* Date Range Picker */}
              <div className="bg-surface-container-low p-6 rounded-xl flex flex-col gap-4 min-w-[320px]">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold uppercase tracking-widest text-secondary">
                    Période de Révision
                  </span>
                  <span className="material-symbols-outlined text-primary">calendar_today</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-on-surface-variant uppercase mb-1">Date Début</p>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-surface-container-lowest p-3 rounded-lg ghost-border text-on-surface outline-none focus:ring-2 focus:ring-primary/20 border-none"
                    />
                  </div>
                  <span className="material-symbols-outlined text-outline-variant mt-4">arrow_forward</span>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-on-surface-variant uppercase mb-1">Date Fin</p>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-surface-container-lowest p-3 rounded-lg ghost-border text-on-surface outline-none focus:ring-2 focus:ring-primary/20 border-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Word Source Filter */}
          <section className="mb-12">
            <h3 className="font-headline font-bold text-lg text-on-surface mb-4">Source des Mots</h3>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setWordSource('all')}
                className={`px-5 py-3 rounded-xl font-semibold text-sm transition-all ${
                  wordSource === 'all'
                    ? 'primary-gradient text-on-primary shadow-lg'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base">group</span>
                  Tous les mots ({allWords.length})
                </span>
              </button>
              <button
                onClick={() => setWordSource('mine')}
                className={`px-5 py-3 rounded-xl font-semibold text-sm transition-all ${
                  wordSource === 'mine'
                    ? 'primary-gradient text-on-primary shadow-lg'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base">person</span>
                  Mes mots ({myWordsCount})
                </span>
              </button>
              {MOCK_USERS.filter(u => u.id !== user?.id).slice(0, 4).map(u => {
                const count = allWords.filter(w => w.user_id === u.id).length;
                if (count === 0) return null;
                return (
                  <button
                    key={u.id}
                    onClick={() => setWordSource(u.id)}
                    className={`px-5 py-3 rounded-xl font-semibold text-sm transition-all ${
                      wordSource === u.id
                        ? 'primary-gradient text-on-primary shadow-lg'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    {u.name} ({count})
                  </button>
                );
              })}
            </div>
          </section>

          {/* Start Button */}
          <div className="text-center">
            <button
              onClick={startQuiz}
              className="primary-gradient text-on-primary font-bold py-5 px-16 rounded-xl text-lg shadow-lg hover:shadow-xl transition-all duration-300 inline-flex items-center gap-3"
            >
              Commencer le Quiz
              <span className="material-symbols-outlined">play_arrow</span>
            </button>
            <p className="text-on-surface-variant text-sm mt-4">
              {wordSource === 'all' ? `${allWords.length} mots disponibles` : wordSource === 'mine' ? `${myWordsCount} de vos mots` : `Mots de ${MOCK_USERS.find(u => u.id === wordSource)?.name}`}
              {startDate && endDate && ` • Filtré par dates`}
            </p>
          </div>

          {/* Previous Results Preview */}
          <section className="mt-24 pt-16 bg-surface-container-low/30 rounded-[48px] p-8 md:p-16">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-block p-4 rounded-full bg-secondary-container mb-6">
                <span className="material-symbols-outlined text-4xl text-on-secondary-container filled">
                  award_star
                </span>
              </div>
              <h2 className="font-headline text-4xl font-extrabold text-on-surface mb-2">
                Prêt à Tester vos Connaissances ?
              </h2>
              <p className="text-on-surface-variant font-medium">
                Sélectionnez une période et lancez un quiz pour réviser votre vocabulaire.
              </p>
            </div>
          </section>
        </>
      )}

      {/* ── ACTIVE QUIZ STATE ── */}
      {quizState === 'active' && currentWord && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Quiz Card */}
          <div className="lg:col-span-8 bg-surface-container-low rounded-3xl p-1 md:p-2">
            <div className="bg-surface-container-lowest rounded-[22px] p-8 md:p-12 shadow-sm">
              {/* Progress */}
              <div className="mb-12">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm font-semibold text-secondary uppercase tracking-widest">
                    Question {currentIndex + 1} sur {quizWords.length}
                  </span>
                  <span className="text-primary font-bold">
                    {Math.round(progress)}% Complété
                  </span>
                </div>
                <div className="w-full h-3 bg-surface-container-high rounded-full overflow-hidden">
                  <div
                    className="h-full primary-gradient rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Question */}
              <div className="text-center py-8">
                <p className="text-sm font-medium text-tertiary mb-6 uppercase tracking-[0.2em]">
                  Traduisez ce mot
                </p>
                <h2
                  className="font-headline text-7xl font-bold text-on-surface mb-12 leading-none"
                  dir="rtl"
                >
                  {currentWord.arabic_word}
                </h2>

                <div className="max-w-md mx-auto space-y-6">
                  <input
                    type="text"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={showFeedback}
                    className={`w-full bg-surface-container-highest border-0 rounded-xl px-6 py-5 text-xl font-medium focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all duration-300 outline-none ${
                      showFeedback ? (isCorrect ? 'ring-2 ring-green-500 bg-green-50' : 'ring-2 ring-error bg-error-container/10') : ''
                    }`}
                    placeholder="Entrez la signification..."
                  />

                  {showFeedback && (
                    <div className={`flex items-center justify-center gap-2 p-3 rounded-xl ${
                      isCorrect ? 'bg-primary-container text-on-primary-container' : 'bg-error-container/20 text-error'
                    }`}>
                      <span className="material-symbols-outlined filled">
                        {isCorrect ? 'check_circle' : 'cancel'}
                      </span>
                      <span className="font-semibold">
                        {isCorrect ? 'Correct !' : `Réponse: ${currentWord.meaning}`}
                      </span>
                    </div>
                  )}

                  {!showFeedback && (
                    <button
                      onClick={checkAnswer}
                      disabled={!userAnswer.trim()}
                      className="w-full primary-gradient text-on-primary font-bold py-5 rounded-xl text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 group disabled:opacity-50"
                    >
                      <span>Vérifier la Réponse</span>
                      <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">
                        arrow_forward
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-surface-container-low rounded-2xl p-6">
              <h3 className="font-headline font-bold text-xl mb-4">Concentration du Jour</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-primary text-xl filled">psychology</span>
                  </div>
                  <div>
                    <p className="font-semibold text-on-surface">Espacement Précis</p>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      Concentrez-vous sur les nuances des racines arabes.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-tertiary-container flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-tertiary-dim text-xl filled">timer</span>
                  </div>
                  <div>
                    <p className="font-semibold text-on-surface">Rythme de 3 Minutes</p>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      Prenez votre temps pour chaque réponse.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Score Tracker */}
            <div className="bg-surface-container-low rounded-2xl p-6">
              <h3 className="font-headline font-bold text-lg mb-3">Score en Direct</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-primary">
                  {answers.filter(a => a.correct).length}
                </span>
                <span className="text-xl text-outline-variant">/{answers.length}</span>
              </div>
              <p className="text-sm text-on-surface-variant mt-1">réponses correctes</p>
            </div>
          </div>
        </div>
      )}

      {/* ── RESULTS STATE ── */}
      {quizState === 'results' && results && (
        <section className="bg-surface-container-low/30 rounded-[48px] p-8 md:p-16 animate-fade-in">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-16">
              <div className="inline-block p-4 rounded-full bg-secondary-container mb-6">
                <span className="material-symbols-outlined text-4xl text-on-secondary-container filled">
                  award_star
                </span>
              </div>
              <h2 className="font-headline text-4xl font-extrabold text-on-surface mb-2">
                Résultats de la Session
              </h2>
              <p className="text-on-surface-variant font-medium">
                Session terminée
              </p>
            </div>

            {/* Score Cards */}
            <div className="grid grid-cols-2 gap-8 mb-16">
              <div className="text-center bg-surface-container-lowest rounded-2xl p-8 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-widest text-secondary mb-2">
                  Score Final
                </p>
                <p className="text-6xl font-black text-primary">
                  {results.score}
                  <span className="text-2xl text-outline-variant font-normal">/100</span>
                </p>
              </div>
              <div className="text-center bg-surface-container-lowest rounded-2xl p-8 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-widest text-secondary mb-2">
                  Précision
                </p>
                <p className="text-6xl font-black text-tertiary">
                  {results.correctAnswers}
                  <span className="text-2xl text-outline-variant font-normal">/{results.totalQuestions}</span>
                </p>
              </div>
            </div>

            {/* Missed Words */}
            {results.missedWords.length > 0 && (
              <div>
                <h3 className="font-headline font-bold text-xl mb-6 flex items-center gap-2">
                  <span className="material-symbols-outlined text-error filled">error</span>
                  Mots Manqués
                </h3>
                <div className="space-y-4">
                  {results.missedWords.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-6 bg-surface-container-lowest rounded-xl ghost-border">
                      <div className="flex items-center gap-6">
                        <span className="text-2xl font-bold font-headline" dir="rtl">
                          {item.word.arabic_word}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-on-surface-variant uppercase mb-1">
                            Votre Réponse
                          </p>
                          <p className="text-error font-medium">{item.userAnswer}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-on-surface-variant uppercase mb-1 text-primary">
                          Bonne Réponse
                        </p>
                        <p className="font-bold text-primary">{item.word.meaning}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.missedWords.length === 0 && (
              <div className="text-center py-8">
                <span className="material-symbols-outlined text-5xl text-primary filled block mb-4">emoji_events</span>
                <p className="text-xl font-bold text-on-surface">Score parfait ! Bravo !</p>
              </div>
            )}

            {/* Retry Button */}
            <div className="mt-12 text-center space-x-4">
              <button
                onClick={() => setQuizState('setup')}
                className="bg-surface-container-high text-on-surface font-bold px-10 py-4 rounded-full hover:bg-surface-container-highest transition-colors"
              >
                Nouveau Quiz
              </button>
              <button
                onClick={startQuiz}
                className="primary-gradient text-on-primary font-bold px-10 py-4 rounded-full shadow-lg"
              >
                Reprendre la Session
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
