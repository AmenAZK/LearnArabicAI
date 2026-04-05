'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Group } from '@/lib/types';
import { getUserGroups, createGroup, joinGroupWithCode, leaveGroup } from '@/lib/data-services';

export default function GroupsPage() {
  const { user } = useAuth();
  
  const [groups, setGroups] = useState<Group[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  
  const [inviteCode, setInviteCode] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupIsPrivate, setNewGroupIsPrivate] = useState(true);
  const [createdCode, setCreatedCode] = useState('');
  
  const [statusMessage, setStatusMessage] = useState({ text: '', isError: false });
  const [copySuccess, setCopySuccess] = useState(false);
  
  useEffect(() => {
    if (user) {
      loadGroups();
    }
  }, [user]);

  async function loadGroups() {
    setLoadingGroups(true);
    const fetchedGroups = await getUserGroups(user!.id);
    setGroups(fetchedGroups);
    setLoadingGroups(false);
  }

  const showStatus = (text: string, isError = false) => {
    setStatusMessage({ text, isError });
    setTimeout(() => setStatusMessage({ text: '', isError: false }), 4000);
  };

  const handleJoin = async () => {
    if (!inviteCode.trim() || !user) return;
    try {
      await joinGroupWithCode(inviteCode.trim(), user.id);
      showStatus(`Groupe rejoint avec succès !`);
      setInviteCode('');
      loadGroups(); // Refresh list
    } catch (err: any) {
      showStatus(err.message || 'Erreur lors de la rejoindre du groupe', true);
    }
  };

  const handleCreate = async () => {
    if (!newGroupName.trim() || !user) return;
    try {
      const group = await createGroup(newGroupName.trim(), newGroupIsPrivate, user.id);
      setCreatedCode(group.invite_code || '');
      loadGroups(); // Refresh list on background
    } catch (err: any) {
      showStatus(err.message, true);
    }
  };

  const handleLeave = async (groupId: string) => {
    if (!user || !confirm("Voulez-vous vraiment quitter ce groupe ?")) return;
    try {
      await leaveGroup(groupId, user.id);
      showStatus("Vous avez quitté le groupe.");
      loadGroups();
    } catch (err: any) {
      showStatus(err.message, true);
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

  const publicGroups = groups.filter(g => !g.is_private);
  const privateGroups = groups.filter(g => g.is_private);

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <div className="mb-16">
        <h1 className="font-headline font-extrabold text-5xl text-on-surface tracking-tighter mb-4">
          Cercle d&apos;Étude
        </h1>
        <p className="text-on-surface-variant max-w-xl text-lg">
          Gérez vos groupes de mots, invitez vos amis et préparez-vous pour la session d&apos;apprentissage du jour.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Actions */}
        <aside className="lg:col-span-4 space-y-8">
          <section className="bg-surface-container-low p-8 rounded-xl space-y-6">
            <h2 className="font-headline font-bold text-xl text-on-surface">Actions du Groupe</h2>
            <div className="space-y-4">
              <label className="block text-sm font-medium text-on-surface-variant">
                Rejoindre via un code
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
              {statusMessage.text && (
                <p className={`text-sm font-medium ${statusMessage.isError ? 'text-error' : 'text-primary'}`}>
                  {statusMessage.text}
                </p>
              )}
            </div>
            <div className="pt-4">
              <button
                onClick={() => setShowCreateModal(true)}
                className="w-full bg-surface-container-high text-on-surface py-4 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-surface-container-highest transition-colors"
              >
                <span className="material-symbols-outlined">add_circle</span>
                <span>Créer un Groupe</span>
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
              Vous êtes actuellement membre de {groups.length} groupe(s).
            </p>
          </div>
        </aside>

        {/* Main List Area */}
        <div className="lg:col-span-8 space-y-6">
          {loadingGroups ? (
             <div className="p-8 text-center text-on-surface-variant">Chargement de vos groupes...</div>
          ) : groups.length === 0 ? (
             <div className="p-12 text-center bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30">
               <span className="material-symbols-outlined text-6xl text-outline mb-4">group_off</span>
               <h3 className="font-headline font-bold text-xl mb-2 text-on-surface">Aucun groupe</h3>
               <p className="text-on-surface-variant max-w-sm mx-auto">Vous ne faites partie d&apos;aucun groupe. Rejoignez un groupe existant ou créez le vôtre !</p>
             </div>
          ) : (
            groups.map((group) => (
              <div key={group.id} className="relative group overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/30">
                <div className="relative p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                        group.is_private 
                          ? 'bg-secondary-container text-on-secondary-container' 
                          : 'bg-primary-container text-on-primary-container'
                      }`}>
                        {group.is_private ? 'Privé' : 'Public'}
                      </span>
                      {group.streak_count !== undefined && (
                        <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-error-container text-on-error-container flex items-center space-x-1">
                          <span className="material-symbols-outlined text-[12px]">local_fire_department</span>
                          <span>{group.streak_count}</span>
                        </span>
                      )}
                    </div>
                    <h3 className="font-headline font-black text-2xl text-on-surface tracking-tight">
                      {group.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-on-surface-variant pt-2">
                       <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-base">tag</span>
                          {group.invite_code}
                       </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => handleLeave(group.id)}
                      className="px-4 py-3 rounded-lg font-bold text-sm bg-error/10 text-error hover:bg-error/20 transition-colors"
                      title="Quitter le groupe"
                    >
                      <span className="material-symbols-outlined">logout</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* CREATE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-container-high w-full max-w-md rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-headline font-bold text-2xl text-on-surface">Créer un Groupe</h3>
                <button onClick={closeCreateModal} className="text-on-surface-variant hover:text-on-surface rounded-full p-2 hover:bg-surface-container-highest transition-colors">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {!createdCode ? (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-on-surface mb-2">Nom du groupe</label>
                    <input
                      type="text"
                      autoFocus
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      placeholder="Les Savants de Cordoue..."
                      className="w-full bg-surface-container-highest border-none rounded-xl p-4 text-on-surface placeholder-on-surface-variant/50 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                  </div>

                  <div className="flex items-center justify-between bg-surface-container-highest p-4 rounded-xl cursor-pointer" onClick={() => setNewGroupIsPrivate(!newGroupIsPrivate)}>
                    <div>
                      <h4 className="font-bold text-on-surface">Groupe Privé</h4>
                      <p className="text-sm text-on-surface-variant">Seuls les invités peuvent rejoindre</p>
                    </div>
                    <div className={`w-12 h-6 rounded-full transition-colors relative ${newGroupIsPrivate ? 'bg-primary' : 'bg-surface-variant'}`}>
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${newGroupIsPrivate ? 'left-7' : 'left-1'}`} />
                    </div>
                  </div>

                  <button
                    onClick={handleCreate}
                    disabled={!newGroupName.trim()}
                    className="w-full primary-gradient text-on-primary font-bold py-4 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-opacity text-lg mt-4"
                  >
                    Créer et générer le code
                  </button>
                </div>
              ) : (
                <div className="text-center space-y-6 py-4 animate-fade-in">
                  <div className="w-20 h-20 bg-primary-container text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="material-symbols-outlined text-4xl">check_circle</span>
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-xl text-on-surface mb-2">Groupe Créé !</h4>
                    <p className="text-on-surface-variant text-sm">Partagez ce code ou ce lien avec vos amis.</p>
                  </div>
                  
                  <div className="bg-surface-container-lowest border-2 border-primary/20 p-6 rounded-2xl">
                    <p className="text-xs font-bold text-primary uppercase tracking-widest mb-2">Code d'invitation</p>
                    <p className="font-mono text-3xl font-black text-on-surface tracking-wider">{createdCode}</p>
                  </div>

                  <button
                    onClick={copyToClipboard}
                    className="w-full flex items-center justify-center space-x-2 bg-surface border border-outline-variant py-4 rounded-xl font-bold text-on-surface hover:bg-surface-container-lowest transition-colors"
                  >
                    {copySuccess ? (
                      <>
                         <span className="material-symbols-outlined text-primary">check</span>
                         <span className="text-primary">Lien Copié !</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined">link</span>
                        <span>Copier le lien direct</span>
                      </>
                    )}
                  </button>
                  <button onClick={closeCreateModal} className="w-full py-4 text-primary font-bold">
                     Retour aux groupes
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
