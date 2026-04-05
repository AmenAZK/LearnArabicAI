'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Group, Profile } from '@/lib/types';
import { getUserGroups, supabase } from '@/lib/data-services';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'group' | 'solo'>('group');
  const [primaryGroup, setPrimaryGroup] = useState<Group | null>(null);
  const [chosenOne, setChosenOne] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  async function loadDashboardData() {
    setLoading(true);
    // 1. Get user groups
    const groups = await getUserGroups(user!.id);
    if (groups && groups.length > 0) {
      const g = groups[0];
      setPrimaryGroup(g);
      
      // 2. Fetch the "Chosen One" profile
      if (g.active_contributor_id) {
        const { data } = await supabase.from('profiles').select('*').eq('id', g.active_contributor_id).single();
        if (data) setChosenOne(data);
      }
    }
    setLoading(false);
  }

  const isChosenOne = user?.id === primaryGroup?.active_contributor_id;

  if (loading) {
     return <div className="p-8 text-center text-on-surface-variant">Synchronisation de vos rituels...</div>;
  }

  return (
    <div className="animate-fade-in">
      {/* Mode Switcher */}
      <div className="flex justify-center mb-10">
         <div className="bg-surface-container-high p-1 rounded-full flex gap-1">
            <button 
               onClick={() => setActiveTab('group')}
               className={`px-6 py-2 rounded-full font-bold text-sm transition-all ${activeTab === 'group' ? 'bg-surface shadow-sm text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
               Hub Collectif
            </button>
            <button 
               onClick={() => setActiveTab('solo')}
               className={`px-6 py-2 rounded-full font-bold text-sm transition-all ${activeTab === 'solo' ? 'bg-surface shadow-sm text-tertiary' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
               Solo Sanctum
            </button>
         </div>
      </div>

      {activeTab === 'group' ? (
        <>
          {/* Header Section */}
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <div className="max-w-2xl">
              {/* Streak Badge */}
              {primaryGroup && (
                <div className="inline-flex items-center gap-2 bg-primary-container text-on-primary-container px-4 py-1 rounded-full text-xs font-bold tracking-wide uppercase mb-4 shadow-sm border border-primary/20">
                  <span className="material-symbols-outlined text-sm filled text-primary">local_fire_department</span>
                  Série du groupe: {primaryGroup.streak_count || 0} Jours
                </div>
              )}

              <h2 className="text-5xl md:text-6xl font-black text-on-surface tracking-tighter leading-none mb-6 font-headline">
                Sabah al-Khair,<br />
                <span className="text-primary">{user?.name || 'Savant'}.</span>
              </h2>

              {/* Today's Contributor (The Chosen One) */}
              {primaryGroup ? (
                <div className={`p-4 rounded-2xl w-fit flex items-center gap-4 border ${isChosenOne ? 'bg-primary-container border-primary/30' : 'bg-surface-container-low border-transparent'}`}>
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${isChosenOne ? 'bg-primary text-on-primary' : 'bg-surface-container-highest text-on-surface'}`}>
                    {chosenOne?.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <p className="text-sm font-medium opacity-80">{isChosenOne ? 'Votre Mission' : 'Contributeur du jour'}</p>
                    <p className="font-bold">
                       {isChosenOne ? "Le groupe attend vos mots." : `${chosenOne?.name || 'En attente'} prépare les mots.`}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30">
                  <p className="font-bold text-on-surface">Vous n'avez pas de groupe.</p>
                  <Link href="/groups" className="text-primary text-sm font-bold mt-2 inline-block">Rejoindre un cercle →</Link>
                </div>
              )}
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

          {/* Action Call for Chosen One */}
          {primaryGroup && isChosenOne && (
             <div className="bg-primary text-on-primary rounded-3xl p-8 mb-16 relative overflow-hidden shadow-xl shadow-primary/20">
                <div className="relative z-10">
                   <h3 className="font-headline font-black text-3xl mb-2">C'est votre tour.</h3>
                   <p className="opacity-90 max-w-md mb-6">Ajoutez du vocabulaire profond pour protéger la série du groupe. N'oubliez pas d'inclure les contextes coraniques.</p>
                   <Link href="/add-words" className="inline-flex items-center gap-2 bg-on-primary text-primary px-6 py-3 rounded-xl font-bold hover:shadow-lg transition-all">
                      <span>Inscrire des mots</span>
                      <span className="material-symbols-outlined">arrow_forward</span>
                   </Link>
                </div>
                <span className="material-symbols-outlined absolute -right-4 -bottom-10 text-[200px] opacity-10 rotate-12">history_edu</span>
             </div>
          )}

           {/* Quiz Call to Action */}
           {primaryGroup && !isChosenOne && (
              <div className="bg-surface-container-low rounded-3xl p-8 mb-16 border border-outline-variant/50">
                 <h3 className="font-headline font-bold text-2xl mb-2">Révision Quotidienne</h3>
                 <p className="text-on-surface-variant mb-6">Consultez et testez-vous sur les ajouts récents du groupe.</p>
                 <Link href="/quiz" className="bg-surface-container-highest text-on-surface px-6 py-3 rounded-xl font-bold hover:bg-surface-variant transition-colors">
                    Lancer le Quiz du Groupe
                 </Link>
              </div>
           )}
        </>
      ) : (
        <>
          {/* Solo Sanctum Header */}
          <header className="mb-16">
            <h2 className="text-5xl font-black text-on-surface tracking-tighter leading-none mb-4 font-headline">
              Solo <span className="text-tertiary">Sanctum</span>
            </h2>
            <p className="text-on-surface-variant max-w-xl text-lg">
              Votre espace privé. Réviser vos lacunes, suivre vos statistiques de répétition espacée, ou explorer des mots en solitaire.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-tertiary/10 border border-tertiary/20 p-8 rounded-3xl">
                <h3 className="text-xl font-bold text-tertiary mb-2">Sagesse Personnelle</h3>
                <p className="text-sm opacity-80 mb-6">Inscrivez un mot sans le partager avec le groupe d'étude.</p>
                <Link href="/add-words?solo=true" className="w-full text-center block bg-tertiary text-on-tertiary py-3 rounded-xl font-bold">
                   Ajout Solitaire
                </Link>
             </div>
             <div className="bg-surface-container-lowest border border-outline-variant/30 p-8 rounded-3xl">
                <h3 className="text-xl font-bold mb-2">Flashback (Mots Difficiles)</h3>
                <p className="text-sm text-on-surface-variant mb-6">L'algorithme a détecté des mots dont vous avez besoin de vous souvenir aujourd'hui.</p>
                <Link href="/quiz?mode=spaced" className="w-full text-center block bg-surface-container-highest py-3 rounded-xl font-bold hover:bg-surface-variant transition-colors">
                   Révision Ciblée
                </Link>
             </div>
          </div>
        </>
      )}
    </div>
  );
}
