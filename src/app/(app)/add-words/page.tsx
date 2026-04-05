'use client';

import { useState, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { MOCK_WORDS, groupWordsByDate, formatDateFr } from '@/lib/mock-data';

type WordEntry = {
  arabic: string;
  meaning: string;
};

export default function AddWordsPage() {
  const { user } = useAuth();
  const today = new Date().toISOString().split('T')[0];
  const todayUserWords = MOCK_WORDS.filter(w => w.user_id === user?.id && w.date_added === today);

  const [words, setWords] = useState<WordEntry[]>([
    { arabic: '', meaning: '' },
  ]);
  const [submitted, setSubmitted] = useState(false);
  const [showError, setShowError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const filledCount = words.filter(w => w.arabic.trim() && w.meaning.trim()).length;

  // All words this user has ever added (for the history section)
  const myPastWords = useMemo(() => {
    const all = MOCK_WORDS.filter(w => w.user_id === user?.id);
    return groupWordsByDate(all);
  }, [user?.id]);
  const sortedMyDates = Object.keys(myPastWords).sort().reverse();
  const totalMyWords = Object.values(myPastWords).flat().length;

  const updateWord = (index: number, field: 'arabic' | 'meaning', value: string) => {
    const updated = [...words];
    updated[index] = { ...updated[index], [field]: value };
    setWords(updated);
    setShowError(false);
  };

  const addRow = () => {
    setWords(prev => [...prev, { arabic: '', meaning: '' }]);
  };

  const removeRow = (index: number) => {
    if (words.length <= 1) return;
    setWords(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (filledCount === 0) {
      setShowError(true);
      return;
    }
    setSubmitted(true);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <header className="mb-16">
        <h1 className="font-headline text-5xl font-extrabold text-on-surface tracking-tighter mb-4">
          Enrichissez votre vocabulaire.
        </h1>
        <p className="text-on-surface-variant text-lg max-w-lg leading-relaxed">
          Ajoutez de nouveaux mots à votre lexique. Concentrez-vous sur les nuances de chaque terme.
        </p>
      </header>

      {/* Progress */}
      <div className="mb-12">
        <div className="flex justify-between items-end mb-4">
          <span className="text-secondary font-semibold text-sm uppercase tracking-widest">Progression</span>
          <span className="font-headline text-2xl font-bold text-on-surface">
            {filledCount}/{words.length} <span className="text-on-surface-variant font-medium text-lg">mots remplis</span>
          </span>
        </div>
        <div className="h-3 w-full bg-surface-container-high rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${words.length > 0 ? (filledCount / words.length) * 100 : 0}%` }}
          />
        </div>
      </div>

      {submitted ? (
        <div className="bg-surface-container-lowest p-12 rounded-3xl text-center space-y-6">
          <span className="material-symbols-outlined text-6xl text-primary filled block">check_circle</span>
          <h2 className="font-headline text-3xl font-bold text-on-surface">
            Mots ajoutés avec succès !
          </h2>
          <p className="text-on-surface-variant text-lg">
            Vos mots ont été ajoutés au lexique du groupe !
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
            {(todayUserWords.length > 0 ? todayUserWords : words.map((w, i) => ({
              id: `new-${i}`,
              arabic_word: w.arabic,
              meaning: w.meaning,
            }))).map((w) => (
              <div key={w.id} className="bg-surface-container-low p-6 rounded-2xl">
                <p className="text-2xl font-bold text-primary mb-2" dir="rtl">{w.arabic_word}</p>
                <p className="text-on-surface font-medium">{w.meaning}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Word Entry Forms */}
          <section className="space-y-6">
            {words.map((word, index) => {
              const isFilled = word.arabic.trim() && word.meaning.trim();
              return (
                <div
                  key={index}
                  className={`p-8 rounded-xl transition-all ${
                    isFilled
                      ? 'bg-surface-container-lowest shadow-sm'
                      : 'bg-surface-container-low'
                  }`}
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      isFilled
                        ? 'bg-primary text-white'
                        : 'bg-surface-variant text-on-surface-variant'
                    }`}>
                      {index + 1}
                    </div>
                    <h3 className="font-headline font-bold text-xl text-on-surface flex-1">
                      Mot {index + 1}
                    </h3>
                    {words.length > 1 && (
                      <button
                        onClick={() => removeRow(index)}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-outline-variant hover:text-error hover:bg-error-container/10 transition-colors"
                        title="Supprimer"
                      >
                        <span className="material-symbols-outlined text-lg">close</span>
                      </button>
                    )}
                    {isFilled && (
                      <span className="material-symbols-outlined text-primary filled text-sm">check_circle</span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-secondary uppercase tracking-widest px-1">
                        Mot en Arabe
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        value={word.arabic}
                        onChange={(e) => updateWord(index, 'arabic', e.target.value)}
                        className="w-full bg-surface-container-highest border-none rounded-lg p-4 text-xl font-medium focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                        placeholder="أدخل الكلمة هنا"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-secondary uppercase tracking-widest px-1">
                        Signification
                      </label>
                      <input
                        type="text"
                        value={word.meaning}
                        onChange={(e) => updateWord(index, 'meaning', e.target.value)}
                        className="w-full bg-surface-container-highest border-none rounded-lg p-4 text-xl font-medium focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                        placeholder="Entrez la signification"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Add Another Word */}
          <div className="mt-6 flex justify-center">
            <button
              onClick={addRow}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-container-low text-primary font-semibold hover:bg-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined">add_circle</span>
              Ajouter un autre mot
            </button>
          </div>

          {/* Validation Error */}
          {showError && (
            <div className="mt-8 flex items-center gap-3 text-error p-4 bg-error-container/10 rounded-xl">
              <span className="material-symbols-outlined text-xl">error</span>
              <p className="font-medium text-sm">
                Veuillez remplir au moins un mot avant de soumettre.
              </p>
            </div>
          )}

          {/* Success */}
          {showSuccess && (
            <div className="mt-8 flex items-center gap-3 text-success p-4 bg-primary-container/30 rounded-xl">
              <span className="material-symbols-outlined text-xl filled">check_circle</span>
              <p className="font-medium text-sm">Mots ajoutés avec succès !</p>
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-12 flex justify-center">
            <button
              onClick={handleSubmit}
              className="group relative px-12 py-5 rounded-xl primary-gradient text-white font-bold text-lg shadow-lg hover:translate-y-[-2px] transition-all active:scale-95 overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-3">
                Ajouter au Lexique
                <span className="material-symbols-outlined">auto_stories</span>
              </span>
            </button>
          </div>
        </>
      )}

      {/* ── My Recent Words History ── */}
      <section className="mt-20">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-black text-on-surface tracking-tight font-headline">
            Mes Mots Récents
          </h3>
          <span className="text-on-surface-variant text-sm font-medium">
            {totalMyWords} mots au total
          </span>
        </div>

        <div className="bg-surface-container-low rounded-[2rem] p-4 md:p-8">
          <div className="space-y-10 max-h-[500px] overflow-y-auto no-scrollbar pr-4">
            {sortedMyDates.map((date, idx) => (
              <div key={date} className="relative pl-12 border-l border-outline-variant/30">
                <div className={`absolute -left-2 top-0 w-4 h-4 rounded-full ring-8 ring-surface-container-low ${
                  idx === 0 ? 'bg-primary' : 'bg-outline-variant'
                }`} />
                <h4 className="text-sm font-black uppercase tracking-[0.2em] text-outline mb-4">
                  {date === today ? "Aujourd'hui" : formatDateFr(date)}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {myPastWords[date].map((word) => (
                    <div
                      key={word.id}
                      className="bg-surface-container-lowest p-5 rounded-2xl group hover:bg-primary transition-colors duration-300"
                    >
                      <p className="text-2xl font-bold text-primary group-hover:text-on-primary mb-1" dir="rtl">
                        {word.arabic_word}
                      </p>
                      <p className="text-on-surface font-medium group-hover:text-on-primary text-sm">
                        {word.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {sortedMyDates.length === 0 && (
              <div className="text-center py-12 text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl mb-2 block">history</span>
                <p>Vous n&apos;avez pas encore ajouté de mots.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
