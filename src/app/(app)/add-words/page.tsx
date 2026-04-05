'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { addWords, getUserGroups, supabase } from '@/lib/data-services';
import { Group } from '@/lib/types';
import { useSearchParams } from 'next/navigation';

type WordEntry = {
  arabic: string;
  meaning: string;
  ayah: string;
  root: string;
};

export default function AddWordsPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const isSoloModeUrl = searchParams.get('solo') === 'true';

  const [words, setWords] = useState<WordEntry[]>([
    { arabic: '', meaning: '', ayah: '', root: '' },
  ]);
  const [destination, setDestination] = useState<'group' | 'solo'>(isSoloModeUrl ? 'solo' : 'group');
  const [userGroups, setUserGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showError, setShowError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  // Stats for the sidebar
  const [soloCount, setSoloCount] = useState(0);

  useEffect(() => {
    if (user) {
      loadContext();
    }
  }, [user]);

  async function loadContext() {
    // Load groups
    const groups = await getUserGroups(user!.id);
    setUserGroups(groups);
    if (groups.length > 0) {
       setSelectedGroupId(groups[0].id);
    } else {
       setDestination('solo');
    }

    // Load simple stats (how many solo words?)
    const { count } = await supabase.from('words').select('*', { count: 'exact', head: true }).eq('user_id', user!.id).is('group_id', null);
    setSoloCount(count || 0);
  }

  const filledCount = words.filter(w => w.arabic.trim() && w.meaning.trim()).length;

  const updateWord = (index: number, field: keyof WordEntry, value: string) => {
    const updated = [...words];
    updated[index] = { ...updated[index], [field]: value };
    setWords(updated);
    setShowError('');
  };

  const addRow = () => {
    setWords(prev => [...prev, { arabic: '', meaning: '', ayah: '', root: '' }]);
  };

  const removeRow = (index: number) => {
    if (words.length <= 1) return;
    setWords(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (filledCount === 0) {
      setShowError("Veuillez remplir au moins un mot (Arabe et Sens requis).");
      return;
    }
    
    if (destination === 'group' && !selectedGroupId) {
       setShowError("Veuillez sélectionner un groupe ou choisir le mode Solo.");
       return;
    }

    setIsSubmitting(true);
    setShowError('');
    
    try {
      const validWords = words.filter(w => w.arabic.trim() && w.meaning.trim());
      const formattedInputs = validWords.map(w => ({
         arabicWord: w.arabic,
         meaning: w.meaning,
         ayah: w.ayah.trim() || undefined,
         root: w.root.trim() || undefined
      }));
      
      const targetGroup = destination === 'group' ? selectedGroupId : null;
      await addWords(formattedInputs, targetGroup, user!.id);
      
      setShowSuccess(true);
      setWords([{ arabic: '', meaning: '', ayah: '', root: '' }]); // Reset
      loadContext(); // Refresh stats
      setTimeout(() => setShowSuccess(false), 4000);
    } catch (err: any) {
      setShowError(err.message || 'Erreur lors de la sauvegarde.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in pb-20">
      {/* Header */}
      <div className="mb-12">
        <h1 className="font-headline font-extrabold text-5xl text-on-surface tracking-tighter mb-4">
          Enrichir le Lexique
        </h1>
        <p className="text-on-surface-variant max-w-2xl text-lg">
          Saisissez de nouveaux mots pour alimenter votre Sanctuaire ou le hub de votre groupe.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Editor */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Destination Toggle */}
          <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
             <div>
                <h3 className="font-bold text-on-surface mb-1">Destination</h3>
                <p className="text-sm text-on-surface-variant">Où souhaitez-vous sauvegarder ces mots ?</p>
             </div>
             
             <div className="flex bg-surface-container-high rounded-lg p-1 w-full md:w-auto">
                <button 
                  onClick={() => setDestination('group')}
                  disabled={userGroups.length === 0}
                  className={`flex-1 md:px-6 py-2 rounded-md font-bold text-sm transition-colors ${destination === 'group' ? 'bg-surface shadow text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
                >
                  <span className="material-symbols-outlined align-middle mr-1 text-[18px]">group</span>
                  Groupe
                </button>
                <button 
                  onClick={() => setDestination('solo')}
                  className={`flex-1 md:px-6 py-2 rounded-md font-bold text-sm transition-colors ${destination === 'solo' ? 'bg-surface shadow text-tertiary' : 'text-on-surface-variant hover:text-on-surface'}`}
                >
                  <span className="material-symbols-outlined align-middle mr-1 text-[18px]">person</span>
                  Solo Sanctum
                </button>
             </div>
          </div>
          
          {/* Group Selector Dropdown */}
          {destination === 'group' && userGroups.length > 0 && (
             <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 animate-fade-in">
                <label className="block text-sm font-bold text-on-surface mb-2">Sélectionnez le groupe</label>
                <select 
                   value={selectedGroupId}
                   onChange={(e) => setSelectedGroupId(e.target.value)}
                   className="w-full bg-surface-container-highest border-none rounded-xl p-4 text-on-surface focus:ring-2 focus:ring-primary/20 outline-none"
                >
                   {userGroups.map(g => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                   ))}
                </select>
             </div>
          )}

          {/* Dynamic Words Form */}
          <div className="space-y-6 relative">
            <div className={`absolute top-4 left-4 h-[calc(100%-80px)] w-0.5 bg-outline-variant/30 rounded-full hidden md:block`} />
            
            {words.map((word, index) => (
              <div key={index} className="relative bg-surface-container-low p-6 md:p-8 rounded-3xl border border-outline-variant/20 group">
                {/* Visual Connector inside the card */}
                <div className="absolute top-1/2 -left-4 w-4 h-0.5 bg-outline-variant/30 hidden md:block" />
                <div className="absolute top-1/2 -left-5 w-2 h-2 rounded-full bg-primary hidden md:block" />

                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary-container text-primary font-bold flex items-center justify-center text-sm">
                      {index + 1}
                    </div>
                    <span className="font-headline font-bold text-on-surface">Mot #{index + 1}</span>
                  </div>
                  {words.length > 1 && (
                    <button
                      onClick={() => removeRow(index)}
                      className="text-on-surface-variant hover:text-error transition-colors p-2"
                      title="Supprimer"
                    >
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-on-surface-variant mb-2">
                      Mot en Arabe <span className="text-error">*</span>
                    </label>
                    <input
                      type="text"
                      dir="rtl"
                      value={word.arabic}
                      onChange={(e) => updateWord(index, 'arabic', e.target.value)}
                      className="w-full bg-surface-container-highest border-none rounded-xl p-4 text-2xl font-bold font-arabic focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                      placeholder="كتاب"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-on-surface-variant mb-2">
                      Sens / Traduction <span className="text-error">*</span>
                    </label>
                    <input
                      type="text"
                      value={word.meaning}
                      onChange={(e) => updateWord(index, 'meaning', e.target.value)}
                      className="w-full bg-surface-container-highest border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                      placeholder="Livre"
                    />
                  </div>
                </div>

                {/* Enrichment Fields */}
                <div className="p-4 bg-surface-container-lowest rounded-2xl border border-outline-variant/30">
                   <p className="text-xs font-bold uppercase tracking-wider text-outline mb-4">Enrichissement (Optionnel)</p>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                       <label className="block text-sm text-on-surface-variant mb-1">
                         Racine (3 lettres)
                       </label>
                       <input
                         type="text"
                         dir="rtl"
                         value={word.root}
                         onChange={(e) => updateWord(index, 'root', e.target.value)}
                         className="w-full bg-surface-container border-none rounded-lg p-3 text-lg font-arabic focus:ring-2 focus:ring-tertiary/30 outline-none"
                         placeholder="ك ت ب"
                       />
                     </div>
                     <div>
                       <label className="block text-sm text-on-surface-variant mb-1">
                         Contexte Coranique (Ayah)
                       </label>
                       <textarea
                         dir="rtl"
                         value={word.ayah}
                         onChange={(e) => updateWord(index, 'ayah', e.target.value)}
                         className="w-full bg-surface-container border-none rounded-lg p-3 text-lg font-arabic focus:ring-2 focus:ring-tertiary/30 outline-none resize-none h-[52px]"
                         placeholder="ذَٰلِكَ الْكِتَابُ لَا رَيْبَ ۛ فِيهِ"
                       />
                     </div>
                   </div>
                </div>

              </div>
            ))}
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4 pt-4">
            <button
              onClick={addRow}
              className="w-full md:w-auto bg-surface-container-high text-on-surface px-8 py-4 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-surface-container-highest transition-colors border border-outline-variant/30"
            >
              <span className="material-symbols-outlined">add</span>
              <span>Ajouter une ligne</span>
            </button>
            
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full primary-gradient text-on-primary px-10 py-4 rounded-xl font-bold flex items-center justify-center space-x-2 hover:shadow-lg hover:shadow-primary/25 transition-all outline-none focus:ring-4 focus:ring-primary/20 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="material-symbols-outlined animate-spin">refresh</span>
              ) : (
                <>
                  <span className="material-symbols-outlined">cloud_upload</span>
                  <span>Enregistrer ({filledCount} mots)</span>
                </>
              )}
            </button>
          </div>

          {showError && (
            <div className="p-4 bg-error-container text-on-error-container rounded-xl font-medium animate-fade-in">
              {showError}
            </div>
          )}

          {showSuccess && (
            <div className="p-4 bg-primary-container text-on-primary-container rounded-xl font-bold flex items-center space-x-2 animate-fade-in shadow-lg border border-primary/20">
              <span className="material-symbols-outlined text-primary">check_circle</span>
              <span>Vos mots ont été scellés dans la base de données.</span>
            </div>
          )}
        </div>

        {/* Sidebar Info */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-surface-container-lowest p-8 rounded-3xl sticky top-8 border border-outline-variant/30 shadow-sm">
            <h3 className="font-headline font-bold text-xl text-on-surface mb-2">Lexique Personnel</h3>
            <p className="text-on-surface-variant text-sm mb-8">
              Enrichissez chaque mot en incluant sa racine de 3 lettres et un verset du Coran pour comprendre sa profondeur.
            </p>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-surface-container p-4 rounded-2xl">
                <div className="text-3xl font-black text-tertiary mb-1 font-headline">{soloCount}</div>
                <div className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Mots Solo</div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
