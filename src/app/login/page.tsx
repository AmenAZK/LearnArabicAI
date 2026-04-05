'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  // Reset loading state on mount if the router bounced them back
  useEffect(() => {
    setLoading(false);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await login(email, password);
      if (result?.error) {
        setError(result.error);
        setLoading(false);
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err?.message || 'Une erreur de connexion est survenue. Vérifiez votre réseau.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 zen-gradient-bg selection:bg-primary-container selection:text-on-primary-container">
      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center animate-fade-in">
        {/* Left Side: Brand Content */}
        <div className="hidden lg:flex flex-col space-y-8 pr-12">
          <div className="space-y-4">
            <span className="text-primary font-headline font-bold tracking-widest text-sm uppercase">
              Maîtrise de la Langue
            </span>
            <h1 className="text-on-surface font-headline font-extrabold text-6xl tracking-tighter leading-tight">
              Arab Quran
            </h1>
            <p className="text-on-surface-variant text-xl max-w-md leading-relaxed">
              Un espace collaboratif pour étudier le vocabulaire arabe avancé. Plongez dans la richesse des mots à travers la concentration partagée et la précision.
            </p>
          </div>

          {/* Preview Cards */}
          <div className="grid grid-cols-2 gap-4 pt-8">
            <div className="bg-surface-container-low p-6 rounded-xl space-y-3">
              <span className="material-symbols-outlined text-primary">auto_stories</span>
              <h3 className="font-headline font-bold text-on-surface">Racines Profondes</h3>
              <p className="text-sm text-on-surface-variant">
                Explorez l&apos;étymologie classique et l&apos;usage moderne en un seul endroit.
              </p>
            </div>
            <div className="bg-primary-container p-6 rounded-xl space-y-3 mt-8">
              <span className="material-symbols-outlined text-primary">groups</span>
              <h3 className="font-headline font-bold text-on-primary-container">Sagesse Collective</h3>
              <p className="text-sm text-on-primary-container">
                Apprenez aux côtés de vos amis en temps réel.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="flex flex-col items-center lg:items-start w-full">
          <div className="w-full max-w-md glass-panel p-10 rounded-[2rem] shadow-[0_12px_40px_rgba(47,51,50,0.06)] space-y-8">
            {/* Mobile Brand */}
            <div className="lg:hidden text-center space-y-2 mb-4">
              <h2 className="text-on-surface font-headline font-black text-3xl tracking-tighter">
                Arab Quran
              </h2>
              <p className="text-on-surface-variant text-sm">Vocabulaire Arabe Avancé</p>
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl font-headline font-bold tracking-tight text-on-surface">
                Bon Retour
              </h2>
              <p className="text-on-surface-variant">
                Entrez vos identifiants pour continuer vos études.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-semibold text-secondary ml-1">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-14 px-5 rounded-xl bg-surface-container-highest border-none focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all duration-200 placeholder:text-outline-variant text-on-surface outline-none"
                  placeholder="votre@email.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label htmlFor="password" className="text-sm font-semibold text-secondary">
                    Mot de passe
                  </label>
                  <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline cursor-pointer">
                    Oublié ?
                  </Link>
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-14 px-5 rounded-xl bg-surface-container-highest border-none focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all duration-200 placeholder:text-outline-variant text-on-surface outline-none"
                  placeholder="••••••••"
                  required
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 text-error text-sm p-3 bg-error-container/10 rounded-lg">
                  <span className="material-symbols-outlined text-sm">error</span>
                  {error}
                </div>
              )}

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-14 primary-gradient text-on-primary font-headline font-bold rounded-xl shadow-lg shadow-primary/10 hover:opacity-90 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? 'Connexion...' : 'Se Connecter'}
                  {!loading && <span className="material-symbols-outlined text-xl">arrow_forward</span>}
                </button>
              </div>
            </form>

            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-outline-variant/20" />
              <span className="flex-shrink mx-4 text-xs font-medium text-outline uppercase tracking-widest">
                Ou nouveau ici
              </span>
              <div className="flex-grow border-t border-outline-variant/20" />
            </div>

            <p className="text-center text-sm text-on-surface-variant">
              Pas encore de compte ?{' '}
              <Link href="/register" className="text-primary font-bold hover:underline ml-1">
                Créer un compte
              </Link>
            </p>
          </div>

          {/* Arabic Letter Decoration */}
          <div className="mt-12 opacity-40 lg:opacity-100 flex items-center gap-8 lg:-ml-24 pointer-events-none select-none">
            <div className="w-32 h-32 rounded-full border border-outline-variant/30 flex items-center justify-center">
              <span className="text-primary/20 font-headline font-black text-6xl">ع</span>
            </div>
            <div className="w-24 h-24 rounded-full border border-outline-variant/30 flex items-center justify-center -mt-12">
              <span className="text-primary/10 font-headline font-black text-4xl">ق</span>
            </div>
            <div className="hidden md:block w-48 h-1 bg-gradient-to-r from-primary/10 to-transparent rounded-full" />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-8 w-full text-center px-6">
        <p className="text-[10px] text-outline-variant uppercase tracking-[0.2em] max-w-sm mx-auto leading-relaxed">
          &quot;Le cœur du savant se trouve dans la quiétude du mot.&quot;
        </p>
      </footer>
    </div>
  );
}
