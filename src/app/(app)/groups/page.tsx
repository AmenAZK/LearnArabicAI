'use client';

import { useState } from 'react';
import { MOCK_GROUPS, MOCK_WORDS, MOCK_USERS, groupWordsByDate, formatDateFr } from '@/lib/mock-data';

export default function GroupsPage() {
  const [inviteCode, setInviteCode] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [createdCode, setCreatedCode] = useState('');
  const [joinSuccess, setJoinSuccess] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  const publicGroup = MOCK_GROUPS.find(g => !g.is_private);
  const privateGroups = MOCK_GROUPS.filter(g => g.is_private);

  // Words for the public group, grouped by date
  const groupWords = MOCK_WORDS.filter(w => w.group_id === 'g1');
  const wordsByDate = groupWordsByDate(groupWords);
  const sortedDates = Object.keys(wordsByDate).sort().reverse();

  const handleJoin = () => {
    if (inviteCode.trim()) {
      setJoinSuccess(`Rejoint le groupe avec le code ${inviteCode} !`);
      setInviteCode('');
      setTimeout(() => setJoinSuccess(''), 3000);
    }
  };

  const handleCreate = () => {
    if (newGroupName.trim()) {
      // Generate a mock code for demo
      const randomCode = 'HQ-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      setCreatedCode(randomCode);
    }
  };

  const copyToClipboard = () => {
    const link = `${window.location.origin}/join/${createdCode}`;
    navigator.clipboard.writeText(link);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setNewGroupName('');
    setCreatedCode('');
  };

  // Group a day's words by user
  function groupByUser(dateWords: typeof groupWords) {
    const byUser: Record<string, typeof groupWords> = {};
    for (const w of dateWords) {
      if (!byUser[w.user_id]) byUser[w.user_id] = [];
      byUser[w.user_id].push(w);
    }
    return byUser;
  }

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <div className="mb-16">
        <h1 className="font-headline font-extrabold text-5xl text-on-surface tracking-tighter mb-4">
          Apprentissage Collaboratif
        </h1>
        <p className="text-on-surface-variant max-w-xl text-lg">
          Gérez vos groupes de mots, rejoignez des cercles d&apos;étude et organisez votre parcours de vocabulaire arabe.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Actions */}
        <aside className="lg:col-span-4 space-y-8">
          {/* Join Group */}
          <section className="bg-surface-container-low p-8 rounded-xl space-y-6">
            <h2 className="font-headline font-bold text-xl text-on-surface">Actions du Groupe</h2>
            <div className="space-y-4">
              <label className="block text-sm font-medium text-on-surface-variant">
                Rejoindre un groupe via code
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  className="w-full bg-surface-container-highest border-none rounded-lg p-4 focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all outline-none"
                  placeholder="ex: AR-9921"
                />
                <button
                  onClick={handleJoin}
                  className="primary-gradient text-on-primary px-6 rounded-lg font-semibold active:opacity-80 transition-all whitespace-nowrap"
                >
                  Rejoindre
                </button>
              </div>
              {joinSuccess && (
                <p className="text-sm text-primary font-medium">{joinSuccess}</p>
              )}
            </div>
            <div className="pt-4">
              <button
                onClick={() => setShowCreateModal(true)}
                className="w-full bg-surface-container-high text-on-surface py-4 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-surface-container-highest transition-colors"
              >
                <span className="material-symbols-outlined">add_circle</span>
                <span>Créer un Groupe Privé</span>
              </button>
            </div>
          </section>

          {/* Network Status */}
          <div className="bg-tertiary-container/30 p-6 rounded-xl border border-tertiary-fixed-dim/20">
            <div className="flex items-center space-x-3 mb-2">
              <span className="material-symbols-outlined text-tertiary">hub</span>
              <span className="font-bold text-tertiary">Réseau Actif</span>
            </div>
            <p className="text-sm text-on-tertiary-container">
              Vous synchronisez des mots avec {privateGroups.length + 1} groupes différents.
            </p>
          </div>
        </aside>

        {/* Main List Area */}
        <div className="lg:col-span-8 space-y-6">
          {/* Public Group */}
          {publicGroup && (
            <div className="relative group overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
              <div className="relative p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="bg-primary-container text-on-primary-container text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full">
                      Principal
                    </span>
                    <span className="text-on-surface-variant text-sm font-medium">Accès Public</span>
                  </div>
                  <h3 className="font-headline font-black text-3xl text-on-surface tracking-tight">
                    {publicGroup.name}
                  </h3>
                  <p className="text-on-surface-variant max-w-md">
                    Base de données de vocabulaire globale. Synchronisé quotidiennement.
                  </p>
                </div>
                <div className="flex flex-col items-end space-y-4">
                  <div className="flex -space-x-3">
                    {['O', 'L', 'Z', 'S'].map((initial, i) => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-primary-container flex items-center justify-center text-xs font-bold text-primary">
                        {initial}
                      </div>
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-surface-variant flex items-center justify-center text-[10px] font-bold">
                      +4
                    </div>
                  </div>
                  <button className="primary-gradient text-on-primary px-8 py-3 rounded-full font-bold shadow-lg shadow-primary/10">
                    Gérer les Mots
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── Daily Word Feed ── */}
          <div className="pt-4">
            <div className="flex items-center justify-between mb-6">
              <h4 className="font-headline font-bold text-xl text-on-surface">
                Contributions du Groupe
              </h4>
              <span className="text-on-surface-variant text-sm">{groupWords.length} mots</span>
            </div>

            <div className="bg-surface-container-low rounded-[2rem] p-4 md:p-8">
              <div className="space-y-10 max-h-[600px] overflow-y-auto no-scrollbar pr-4">
                {sortedDates.map((date, dateIdx) => {
                  const dayWords = wordsByDate[date];
                  const byUser = groupByUser(dayWords);
                  const today = new Date().toISOString().split('T')[0];

                  return (
                    <div key={date} className="relative pl-12 border-l border-outline-variant/30">
                      <div className={`absolute -left-2 top-0 w-4 h-4 rounded-full ring-8 ring-surface-container-low ${
                        dateIdx === 0 ? 'bg-primary' : 'bg-outline-variant'
                      }`} />
                      <h4 className="text-sm font-black uppercase tracking-[0.2em] text-outline mb-5">
                        {date === today ? "Aujourd'hui" : formatDateFr(date)}
                      </h4>

                      <div className="space-y-4">
                        {Object.entries(byUser).map(([userId, userWords]) => {
                          const profile = MOCK_USERS.find(u => u.id === userId);
                          return (
                            <div
                              key={userId}
                              className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm"
                            >
                              {/* User header */}
                              <div className="flex items-center gap-3 mb-4">
                                <div className="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center text-sm font-bold text-primary">
                                  {profile?.name?.charAt(0) || '?'}
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-on-surface">{profile?.name}</p>
                                  <p className="text-[11px] text-on-surface-variant">
                                    {userWords.length} mot{userWords.length > 1 ? 's' : ''} ajouté{userWords.length > 1 ? 's' : ''}
                                  </p>
                                </div>
                              </div>
                              {/* Words row */}
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {userWords.map((word) => (
                                  <div
                                    key={word.id}
                                    className="bg-surface-container-low p-4 rounded-xl group hover:bg-primary transition-colors duration-300"
                                  >
                                    <p className="text-xl font-bold text-primary group-hover:text-on-primary mb-1" dir="rtl">
                                      {word.arabic_word}
                                    </p>
                                    <p className="text-on-surface-variant font-medium text-sm group-hover:text-on-primary/80">
                                      {word.meaning}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {sortedDates.length === 0 && (
                  <p className="text-center text-on-surface-variant py-8">Aucun mot dans ce groupe.</p>
                )}
              </div>
            </div>
          </div>

          {/* Private Groups Header */}
          <div className="flex items-center justify-between pt-4">
            <h4 className="font-headline font-bold text-xl text-on-surface">Mes Groupes Privés</h4>
            <span className="text-on-surface-variant text-sm">{privateGroups.length} Groupes</span>
          </div>

          {/* Private Groups List */}
          <div className="space-y-3">
            {privateGroups.map((group, idx) => {
              const icons = ['menu_book', 'business_center', 'history_edu'];
              return (
                <div
                  key={group.id}
                  className={`flex items-center justify-between p-6 rounded-xl hover:bg-surface-container-high transition-colors group ${
                    idx % 2 === 0 ? 'bg-surface-container-low' : 'bg-surface'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined">{icons[idx % icons.length]}</span>
                    </div>
                    <div>
                      <h5 className="font-bold text-on-surface">{group.name}</h5>
                      <p className="text-xs text-on-surface-variant">
                        Code: {group.invite_code}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="material-symbols-outlined text-outline-variant opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                      more_vert
                    </span>
                    <span className="material-symbols-outlined text-primary cursor-pointer">
                      chevron_right
                    </span>
                  </div>
                </div>
              );
            })}

            {privateGroups.length === 0 && (
              <div className="text-center py-12 text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl mb-2 block">group_add</span>
                <p>Vous n&apos;avez pas encore de groupe privé.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-surface-container-lowest rounded-3xl p-8 max-w-md w-full space-y-6 shadow-2xl">
            {createdCode ? (
              <div className="text-center space-y-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-container">
                  <span className="material-symbols-outlined text-3xl text-primary filled">check_circle</span>
                </div>
                <h2 className="font-headline font-bold text-2xl text-on-surface">Groupe Créé !</h2>
                <p className="text-on-surface-variant">
                  Partagez ce code ou ce lien avec vos amis pour qu&apos;ils puissent vous rejoindre.
                </p>
                
                <div className="bg-surface-container-highest p-4 rounded-xl flex items-center justify-between">
                  <span className="font-bold text-lg tracking-widest text-on-surface">{createdCode}</span>
                  <button 
                    onClick={copyToClipboard}
                    className="p-2 hover:bg-surface-variant rounded-lg transition-colors text-primary"
                    title="Copier le lien"
                  >
                    <span className="material-symbols-outlined">{copySuccess ? 'check' : 'content_copy'}</span>
                  </button>
                </div>

                <button
                  onClick={closeCreateModal}
                  className="w-full primary-gradient text-on-primary py-3 rounded-xl font-semibold"
                >
                  Terminer
                </button>
              </div>
            ) : (
              <>
                <h2 className="font-headline font-bold text-2xl text-on-surface">Créer un Groupe Privé</h2>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-secondary">Nom du groupe</label>
                  <input
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="w-full bg-surface-container-highest border-none rounded-lg p-4 focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all outline-none"
                    placeholder="ex: Vocabulaire Coranique"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={closeCreateModal}
                    className="flex-1 bg-surface-container-high text-on-surface py-3 rounded-xl font-semibold hover:bg-surface-variant transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleCreate}
                    className="flex-1 primary-gradient text-on-primary py-3 rounded-xl font-semibold disabled:opacity-50"
                    disabled={!newGroupName.trim()}
                  >
                    Créer
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
