'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await resetPassword(email);
    if (result.error) {
      setError(result.error);
    } else {
      setSent(true);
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

        {sent ? (
          <div className="text-center space-y-6 py-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-container">
              <span className="material-symbols-outlined text-3xl text-primary filled">mark_email_read</span>
            </div>
            <h3 className="font-headline font-bold text-2xl text-on-surface">Email envoyé !</h3>
            <p className="text-on-surface-variant leading-relaxed">
              Un lien de réinitialisation a été envoyé à <strong className="text-on-surface">{email}</strong>. 
              Vérifiez votre boîte de réception et cliquez sur le lien pour créer un nouveau mot de passe.
            </p>
            <Link href="/login" className="text-primary font-bold hover:underline inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              Retour à la connexion
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <h2 className="text-2xl font-headline font-bold tracking-tight text-on-surface">
                Mot de passe oublié ?
              </h2>
              <p className="text-on-surface-variant text-sm">
                Entrez votre email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="reset-email" className="block text-sm font-semibold text-secondary ml-1">
                  Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-14 px-5 rounded-xl bg-surface-container-highest border-none focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all duration-200 placeholder:text-outline-variant text-on-surface outline-none"
                  placeholder="votre@email.com"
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
                {loading ? 'Envoi...' : 'Envoyer le lien'}
                {!loading && <span className="material-symbols-outlined text-xl">send</span>}
              </button>
            </form>

            <p className="text-center text-sm text-on-surface-variant">
              <Link href="/login" className="text-primary font-bold hover:underline">
                Retour à la connexion
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
