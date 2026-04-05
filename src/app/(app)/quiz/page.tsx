'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getDueRevisionDeck, getDailyGroupQuiz, updateWordStats, getUserGroups } from '@/lib/data-services';
import { Group } from '@/lib/types';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';

type QuizState = 'setup' | 'active' | 'results';
type QuizMode = 'flashback' | 'daily';

export default function QuizPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [quizState, setQuizState] = useState<QuizState>('setup');
  const [mode, setMode] = useState<QuizMode>(searchParams.get('mode') === 'spaced' ? 'flashback' : 'daily');
  
  const [quizWords, setQuizWords] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [primaryGroup, setPrimaryGroup] = useState<Group | null>(null);

  // Stats
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);

  useEffect(() => {
    if (user) loadContext();
  }, [user]);

  async function loadContext() {
     const groups = await getUserGroups(user!.id);
     if (groups.length > 0) setPrimaryGroup(groups[0]);
  }

  const startQuiz = async () => {
    setLoading(true);
    try {
       if (mode === 'daily') {
          if (!primaryGroup) throw new Error("Vous n'avez pas de groupe pour un quiz quotidien.");
          const words = await getDailyGroupQuiz(primaryGroup.id);
          setQuizWords(words);
       } else {
          const words = await getDueRevisionDeck(user!.id, 20); // up to 20 words
          setQuizWords(words);
       }
       setQuizState('active');
       setCurrentIndex(0);
       setCorrectCount(0);
       setIncorrectCount(0);
       setIsFlipped(false);
    } catch (err: any) {
       alert(err.message);
    } finally {
       setLoading(false);
    }
  };

  const handleAnswer = async (isCorrect: boolean) => {
    const currentWord = quizWords[currentIndex];
    
    // Update Stats in DB silently
    updateWordStats(user!.id, currentWord.id, isCorrect).catch(console.error);

    if (isCorrect) setCorrectCount(c => c + 1);
    else setIncorrectCount(c => c + 1);

    if (currentIndex + 1 < quizWords.length) {
       setCurrentIndex(c => c + 1);
       setIsFlipped(false);
    } else {
       setQuizState('results');
    }
  };

  if (quizState === 'setup') {
    return (
      <div className="animate-fade-in max-w-2xl mx-auto pt-10">
        <h1 className="font-headline font-extrabold text-5xl text-on-surface tracking-tighter mb-4 text-center">
          L'arène d'apprentissage
        </h1>
        <p className="text-on-surface-variant text-lg text-center mb-12">
          Choisissez votre mode de révision. L'algorithme déterminera ce que vous devez revoir.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <button
            onClick={() => setMode('daily')}
            className={`p-8 rounded-3xl text-left transition-all border-2 ${mode === 'daily' ? 'bg-primary-container border-primary text-on-primary-container shadow-lg' : 'bg-surface-container-lowest border-outline-variant/30 text-on-surface hover:border-primary/50'}`}
          >
            <span className="material-symbols-outlined text-4xl mb-4 text-primary">today</span>
            <h3 className="font-headline font-bold text-2xl mb-2">Check-in Quotidien</h3>
            <p className="opacity-80 text-sm">Révisez uniquement les mots partagés par le groupe aujourd'hui.</p>
          </button>
          
          <button
            onClick={() => setMode('flashback')}
            className={`p-8 rounded-3xl text-left transition-all border-2 ${mode === 'flashback' ? 'bg-tertiary-container border-tertiary text-on-tertiary-container shadow-lg' : 'bg-surface-container-lowest border-outline-variant/30 text-on-surface hover:border-tertiary/50'}`}
          >
            <span className="material-symbols-outlined text-4xl mb-4 text-tertiary">history</span>
            <h3 className="font-headline font-bold text-2xl mb-2">Flashback Spacé</h3>
            <p className="opacity-80 text-sm">L'algorithme de répétition espacée cible vos mots les plus fragiles.</p>
          </button>
        </div>

        <button
          onClick={startQuiz}
          disabled={loading}
          className="w-full primary-gradient text-on-primary py-5 rounded-2xl font-bold text-xl hover:shadow-primary/30 hover:shadow-xl transition-all disabled:opacity-50"
        >
          {loading ? 'Chargement des mémoires...' : 'Débuter la session'}
        </button>
      </div>
    );
  }

  if (quizState === 'active' && quizWords.length === 0) {
     return (
       <div className="animate-fade-in max-w-xl mx-auto pt-20 text-center">
         <span className="material-symbols-outlined text-6xl text-outline mb-4">task_alt</span>
         <h2 className="font-headline font-bold text-3xl mb-4">Aucun mot à réviser</h2>
         <p className="text-on-surface-variant mb-8">
            {mode === 'daily' ? "Le groupe n'a pas encore ajouté de mots aujourd'hui." : "Vous êtes parfaitement à jour dans vos révisions espacées !"}
         </p>
         <button onClick={() => setQuizState('setup')} className="bg-surface-container-highest px-8 py-3 rounded-full font-bold">Retour</button>
       </div>
     );
  }

  if (quizState === 'active') {
    const currentWord = quizWords[currentIndex];
    const progress = ((currentIndex) / quizWords.length) * 100;

    return (
      <div className="animate-fade-in max-w-4xl mx-auto flex flex-col items-center">
        {/* Progress Bar */}
        <div className="w-full max-w-2xl mb-12">
          <div className="flex justify-between text-sm font-bold text-on-surface-variant mb-2">
            <span className="uppercase tracking-widest">{mode === 'daily' ? 'Check-in' : 'Flashback'}</span>
            <span>{currentIndex + 1} / {quizWords.length}</span>
          </div>
          <div className="h-2 bg-surface-container-highest rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Flashcard */}
        <div 
           onClick={() => !isFlipped && setIsFlipped(true)}
           className={`w-full max-w-2xl bg-surface-container-lowest rounded-[40px] shadow-2xl border border-outline-variant/30 overflow-hidden relative cursor-pointer min-h-[400px] transition-all flex flex-col items-center justify-center p-12 ${isFlipped ? 'cursor-default' : 'hover:scale-[1.02]'}`}
        >
           {/* Top tags */}
           {currentWord.root_word && (
              <div className="absolute top-8 left-8 bg-tertiary-container text-tertiary px-4 py-1 rounded-full text-sm font-bold font-arabic">
                 {currentWord.root_word}
              </div>
           )}

           {!isFlipped ? (
              <div className="text-center animate-fade-in">
                 <h2 className="text-7xl md:text-8xl font-arabic font-black text-on-surface mb-6 leading-tight">
                    {currentWord.arabic_word}
                 </h2>
                 <p className="text-on-surface-variant font-medium flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined">touch_app</span>
                    Taper pour retourner
                 </p>
              </div>
           ) : (
              <div className="text-center animate-fade-in w-full">
                 <h2 className="text-6xl font-arabic font-bold text-on-surface mb-8 opacity-50">
                    {currentWord.arabic_word}
                 </h2>
                 <p className="text-4xl md:text-5xl font-black text-primary font-headline mb-8">
                    {currentWord.meaning}
                 </p>
                 
                 {currentWord.ayah_context && (
                    <div className="bg-surface-container p-6 rounded-2xl w-full border border-tertiary/20">
                       <p className="text-xs uppercase tracking-widest text-tertiary font-bold mb-3">Contexte Coranique</p>
                       <p className="text-2xl font-arabic leading-relaxed">
                          {currentWord.ayah_context}
                       </p>
                    </div>
                 )}
              </div>
           )}
        </div>

        {/* Action Buttons (Only visible when flipped) */}
        <div className={`flex gap-6 mt-12 transition-all ${isFlipped ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
           <button 
              onClick={() => handleAnswer(false)}
              className="bg-error-container text-error px-10 py-5 rounded-2xl font-bold hover:shadow-lg transition-transform hover:-translate-y-1 flex items-center gap-2 text-lg"
           >
              <span className="material-symbols-outlined">close</span>
              J'avais faux
           </button>
           <button 
              onClick={() => handleAnswer(true)}
              className="bg-primary text-on-primary px-10 py-5 rounded-2xl font-bold hover:shadow-primary/30 hover:shadow-lg transition-transform hover:-translate-y-1 flex items-center gap-2 text-lg"
           >
              <span className="material-symbols-outlined">check</span>
              J'avais bon
           </button>
        </div>
      </div>
    );
  }

  // Results
  const total = quizWords.length;
  const percentage = Math.round((correctCount / total) * 100);

  return (
    <div className="animate-fade-in max-w-2xl mx-auto pt-10 text-center">
      <div className="w-32 h-32 rounded-full border-8 border-primary flex items-center justify-center mx-auto mb-8 relative">
        <span className="text-4xl font-headline font-black text-primary">{percentage}%</span>
        {percentage === 100 && (
          <span className="absolute -top-2 -right-2 text-4xl">👑</span>
        )}
      </div>

      <h1 className="font-headline font-extrabold text-4xl text-on-surface mb-2">
        {percentage >= 80 ? 'Excellente session !' : percentage >= 50 ? 'Bon effort !' : 'Continuez à pratiquer !'}
      </h1>
      <p className="text-on-surface-variant text-lg mb-12">
        Mots mémorisés : {correctCount} sur {total}
      </p>

      <button
        onClick={() => router.push('/dashboard')}
        className="bg-surface-container-high text-on-surface px-8 py-4 rounded-xl font-bold mx-auto flex items-center space-x-2 hover:bg-surface-container-highest transition-colors"
      >
        <span className="material-symbols-outlined">home</span>
        <span>Retour au Hub</span>
      </button>
    </div>
  );
}
