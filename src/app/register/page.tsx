'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    setLoading(true);
    const result = await register(email, password, name);
    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else if (result.needsVerification) {
      setNeedsVerification(true);
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 zen-gradient-bg selection:bg-primary-container selection:text-on-primary-container">
      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center animate-fade-in">
        {/* Left Side: Brand Content */}
        <div className="hidden lg:flex flex-col space-y-8 pr-12">
          <div className="space-y-4">
            <span className="text-primary font-headline font-bold tracking-widest text-sm uppercase">
              Rejoignez l&apos;Aventure
            </span>
            <h1 className="text-on-surface font-headline font-extrabold text-6xl tracking-tighter leading-tight">
              Arab Quran
            </h1>
            <p className="text-on-surface-variant text-xl max-w-md leading-relaxed">
              Rejoignez votre groupe d&apos;amis et commencez à enrichir votre vocabulaire arabe ensemble.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-8">
            <div className="bg-surface-container-low p-6 rounded-xl space-y-3">
              <span className="material-symbols-outlined text-primary">edit_note</span>
              <h3 className="font-headline font-bold text-on-surface">Vocabulaire Quotidien</h3>
              <p className="text-sm text-on-surface-variant">
                Chaque jour, un membre du groupe partage de nouveaux mots.
              </p>
            </div>
            <div className="bg-primary-container p-6 rounded-xl space-y-3 mt-8">
              <span className="material-symbols-outlined text-primary">quiz</span>
              <h3 className="font-headline font-bold text-on-primary-container">Quiz Intégré</h3>
              <p className="text-sm text-on-primary-container">
                Testez vos connaissances avec des quiz personnalisés par date.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Register Form */}
        <div className="flex flex-col items-center lg:items-start w-full">
          <div className="w-full max-w-md glass-panel p-10 rounded-[2rem] shadow-[0_12px_40px_rgba(47,51,50,0.06)] space-y-8">
            <div className="lg:hidden text-center space-y-2 mb-4">
              <h2 className="text-on-surface font-headline font-black text-3xl tracking-tighter">
                Arab Quran
              </h2>
              <p className="text-on-surface-variant text-sm">Vocabulaire Arabe Avancé</p>
            </div>

            {needsVerification ? (
              <div className="text-center space-y-6 py-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-container">
                  <span className="material-symbols-outlined text-3xl text-primary filled">mark_email_read</span>
                </div>
                <h3 className="font-headline font-bold text-2xl text-on-surface">Vérifiez votre email</h3>
                <p className="text-on-surface-variant leading-relaxed">
                  Un email de confirmation a été envoyé à <strong className="text-on-surface">{email}</strong>.
                  Cliquez sur le lien dans l&apos;email pour activer votre compte.
                </p>
                <Link href="/login" className="text-primary font-bold hover:underline inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">arrow_back</span>
                  Retour à la connexion
                </Link>
              </div>
            ) : (
            <>
            <div className="space-y-2">
              <h2 className="text-3xl font-headline font-bold tracking-tight text-on-surface">
                Créer un Compte
              </h2>
              <p className="text-on-surface-variant">
                Inscrivez-vous pour rejoindre votre groupe d&apos;étude.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-semibold text-secondary ml-1">
                  Nom complet
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-14 px-5 rounded-xl bg-surface-container-highest border-none focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all duration-200 placeholder:text-outline-variant text-on-surface outline-none"
                  placeholder="Votre nom"
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="reg-email" className="block text-sm font-semibold text-secondary ml-1">
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-14 px-5 rounded-xl bg-surface-container-highest border-none focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all duration-200 placeholder:text-outline-variant text-on-surface outline-none"
                  placeholder="votre@email.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="reg-password" className="text-sm font-semibold text-secondary ml-1 block">
                  Mot de passe
                </label>
                <input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-14 px-5 rounded-xl bg-surface-container-highest border-none focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all duration-200 placeholder:text-outline-variant text-on-surface outline-none"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="reg-confirm" className="text-sm font-semibold text-secondary ml-1 block">
                  Confirmer le mot de passe
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
                  {loading ? 'Création...' : 'Créer mon Compte'}
                  {!loading && <span className="material-symbols-outlined text-xl">arrow_forward</span>}
                </button>
              </div>
            </form>

            <p className="text-center text-sm text-on-surface-variant">
              Déjà un compte ?{' '}
              <Link href="/login" className="text-primary font-bold hover:underline ml-1">
                Se connecter
              </Link>
            </p>
            </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
