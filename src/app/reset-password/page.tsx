'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { updatePassword } = useAuth();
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
    const result = await updatePassword(password);
    if (result.error) {
      setError(result.error);
    } else {
      setSuccess(true);
      setTimeout(() => router.push('/dashboard'), 2000);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 zen-gradient-bg">
      <div className="w-full max-w-md glass-panel p-10 rounded-[2rem] shadow-[0_12px_40px_rgba(47,51,50,0.06)] space-y-8 animate-fade-in">
        <div className="text-center space-y-2">
          <h2 className="text-on-surface font-headline font-black text-3xl tracking-tighter">
            Arab Quran
          </h2>
          <p className="text-on-surface-variant text-sm">Vocabulaire Arabe Avancé</p>
        </div>

        {success ? (
          <div className="text-center space-y-4 py-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-container">
              <span className="material-symbols-outlined text-3xl text-primary filled">check_circle</span>
            </div>
            <h3 className="font-headline font-bold text-2xl text-on-surface">Mot de passe mis à jour !</h3>
            <p className="text-on-surface-variant">Redirection vers le tableau de bord...</p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <h2 className="text-2xl font-headline font-bold tracking-tight text-on-surface">
                Nouveau mot de passe
              </h2>
              <p className="text-on-surface-variant text-sm">
                Entrez votre nouveau mot de passe ci-dessous.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="new-password" className="block text-sm font-semibold text-secondary ml-1">
                  Nouveau mot de passe
                </label>
                <input
                  id="new-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-14 px-5 rounded-xl bg-surface-container-highest border-none focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all duration-200 placeholder:text-outline-variant text-on-surface outline-none"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="confirm-new-password" className="block text-sm font-semibold text-secondary ml-1">
                  Confirmer
                </label>
                <input
                  id="confirm-new-password"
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

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 primary-gradient text-on-primary font-headline font-bold rounded-xl shadow-lg shadow-primary/10 hover:opacity-90 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
