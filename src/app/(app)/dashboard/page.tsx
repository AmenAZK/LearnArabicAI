'use client';

import { useAuth } from '@/context/AuthContext';
import { MOCK_WORDS, MOCK_USERS, getTodayContributor, getUserStreak, groupWordsByDate, formatDateFr } from '@/lib/mock-data';

export default function DashboardPage() {
  const { user } = useAuth();
  const today = new Date().toISOString().split('T')[0];

  const contributor = getTodayContributor('g1', MOCK_USERS);
  const streak = getUserStreak(user?.id || '1', MOCK_WORDS);
  const todayWords = MOCK_WORDS.filter(w => w.date_added === today);
  const pastWords = MOCK_WORDS.filter(w => w.date_added !== today);
  const groupedPast = groupWordsByDate(pastWords);
  const sortedDates = Object.keys(groupedPast).sort().reverse();

  const now = new Date();
  const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

  return (
    <div className="animate-fade-in">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
        <div className="max-w-2xl">
          {/* Streak Badge */}
          <div className="inline-flex items-center gap-2 bg-primary-container text-on-primary-container px-4 py-1 rounded-full text-xs font-bold tracking-wide uppercase mb-4">
            <span className="material-symbols-outlined text-sm filled">local_fire_department</span>
            {streak} Jours de série
          </div>

          <h2 className="text-5xl md:text-6xl font-black text-on-surface tracking-tighter leading-none mb-6 font-headline">
            Sabah al-Khair,<br />
            <span className="text-primary">{user?.name || 'Savant'}.</span>
          </h2>

          {/* Today's Contributor */}
          <div className="flex items-center gap-4 bg-surface-container-low p-4 rounded-2xl w-fit">
            <div className="w-12 h-12 rounded-full bg-primary-container flex items-center justify-center text-primary font-bold text-lg">
              {contributor.name.charAt(0)}
            </div>
            <div>
              <p className="text-on-surface-variant text-sm font-medium">Contributeur du jour</p>
              <p className="text-on-surface font-bold">{contributor.name} doit envoyer les mots</p>
            </div>
          </div>
        </div>

        {/* Date Display */}
        <div className="hidden lg:block text-right">
          <div className="text-6xl font-black text-surface-variant leading-none font-headline">
            {String(now.getDate()).padStart(2, '0')}
          </div>
          <div className="text-sm font-bold uppercase tracking-widest text-outline">
            {months[now.getMonth()]} {now.getFullYear()}
          </div>
        </div>
      </header>

      {/* Today's Words */}
      <section className="mb-20">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-black text-on-surface tracking-tight font-headline">
            Sélection du Jour
          </h3>
          <span className="text-primary font-bold text-sm">
            {todayWords.length} mots
          </span>
        </div>

        {todayWords.length === 0 ? (
          <div className="bg-surface-container-low p-12 rounded-3xl text-center">
            <span className="material-symbols-outlined text-5xl text-outline-variant mb-4 block">edit_note</span>
            <p className="text-on-surface-variant text-lg font-medium">
              Aucun mot ajouté aujourd&apos;hui.
            </p>
            <p className="text-outline text-sm mt-2">
              C&apos;est au tour de <strong>{contributor.name}</strong> d&apos;ajouter les mots.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {todayWords.map((word) => (
              <div
                key={word.id}
                className="bg-surface-container-lowest p-8 rounded-3xl shadow-sm group hover:bg-primary transition-colors duration-300"
              >
                <div className="flex flex-col h-full justify-between gap-12">
                  <div>
                    <span
                      className="text-4xl font-headline font-bold text-primary group-hover:text-on-primary block mb-2"
                      dir="rtl"
                    >
                      {word.arabic_word}
                    </span>
                    <h4 className="text-2xl font-black text-on-surface group-hover:text-on-primary tracking-tight font-headline">
                      {word.meaning}
                    </h4>
                  </div>
                  <div className="flex items-center gap-3 pt-6 border-t border-outline-variant/10 group-hover:border-on-primary/20">
                    <div className="w-8 h-8 rounded-full bg-primary-container group-hover:bg-on-primary/20 flex items-center justify-center text-xs font-bold text-primary group-hover:text-on-primary">
                      {word.profiles?.name?.charAt(0)}
                    </div>
                    <span className="text-xs font-semibold text-on-surface-variant group-hover:text-on-primary/70">
                      Ajouté par {word.profiles?.name}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Archives */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-black text-on-surface tracking-tight font-headline">
            Archives Récentes
          </h3>
        </div>

        <div className="bg-surface-container-low rounded-[2rem] p-4 md:p-8">
          <div className="space-y-12 max-h-[500px] overflow-y-auto no-scrollbar pr-4">
            {sortedDates.map((date, idx) => (
              <div key={date} className="relative pl-12 border-l border-outline-variant/30">
                <div className={`absolute -left-2 top-0 w-4 h-4 rounded-full ring-8 ring-surface-container-low ${
                  idx === 0 ? 'bg-primary' : 'bg-outline-variant'
                }`} />
                <h4 className="text-sm font-black uppercase tracking-[0.2em] text-outline mb-6">
                  {formatDateFr(date)}
                </h4>
                <div className="grid gap-4">
                  {groupedPast[date].map((word) => (
                    <div
                      key={word.id}
                      className={`flex items-center justify-between p-6 bg-surface-container-lowest rounded-2xl ${
                        idx > 0 ? 'opacity-80' : ''
                      }`}
                    >
                      <div className="flex items-center gap-8">
                        <span className="text-2xl font-bold text-primary w-24 text-right" dir="rtl">
                          {word.arabic_word}
                        </span>
                        <div>
                          <p className="text-lg font-black text-on-surface">{word.meaning}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                          <p className="text-[10px] font-bold text-outline">PAR</p>
                          <p className="text-xs font-semibold text-on-surface">{word.profiles?.name}</p>
                        </div>
                        <span className="material-symbols-outlined text-outline-variant hover:text-primary cursor-pointer">
                          bookmark
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {sortedDates.length === 0 && (
              <p className="text-center text-on-surface-variant py-8">Aucun mot dans les archives.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
