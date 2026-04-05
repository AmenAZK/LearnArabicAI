'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function JoinGroupPage() {
  const params = useParams();
  const code = params.code as string;
  const router = useRouter();
  const { user } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [groupName, setGroupName] = useState('');

  useEffect(() => {
    if (!user) return;

    // Simulate joining (replace with Supabase call in production)
    const timer = setTimeout(() => {
      setGroupName(`Groupe (${code})`);
      setStatus('success');
    }, 1500);

    return () => clearTimeout(timer);
  }, [code, user]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 zen-gradient-bg">
        <div className="w-full max-w-md glass-panel p-10 rounded-[2rem] shadow-[0_12px_40px_rgba(47,51,50,0.06)] space-y-6 text-center animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-container">
            <span className="material-symbols-outlined text-3xl text-primary filled">group_add</span>
          </div>
          <h2 className="font-headline font-bold text-2xl text-on-surface">
            Rejoindre un Groupe
          </h2>
          <p className="text-on-surface-variant">
            Connectez-vous pour rejoindre le groupe avec le code <strong className="text-primary">{code}</strong>.
          </p>
          <div className="flex flex-col gap-3 pt-4">
            <Link
              href="/login"
              className="w-full h-14 primary-gradient text-on-primary font-headline font-bold rounded-xl shadow-lg flex items-center justify-center"
            >
              Se Connecter
            </Link>
            <Link
              href="/register"
              className="w-full h-14 bg-surface-container-high text-on-surface font-bold rounded-xl flex items-center justify-center hover:bg-surface-container-highest transition-colors"
            >
              Créer un Compte
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 zen-gradient-bg">
      <div className="w-full max-w-md glass-panel p-10 rounded-[2rem] shadow-[0_12px_40px_rgba(47,51,50,0.06)] space-y-6 text-center animate-fade-in">
        {status === 'loading' && (
          <>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-surface-container-high animate-pulse">
              <span className="material-symbols-outlined text-3xl text-primary">hourglass_top</span>
            </div>
            <h2 className="font-headline font-bold text-2xl text-on-surface">Rejoindre en cours...</h2>
            <p className="text-on-surface-variant">
              Code d&apos;invitation : <strong className="text-primary">{code}</strong>
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-container">
              <span className="material-symbols-outlined text-3xl text-primary filled">check_circle</span>
            </div>
            <h2 className="font-headline font-bold text-2xl text-on-surface">
              Bienvenue dans {groupName} !
            </h2>
            <p className="text-on-surface-variant">
              Vous avez rejoint le groupe avec succès.
            </p>
            <button
              onClick={() => router.push('/groups')}
              className="w-full h-14 primary-gradient text-on-primary font-headline font-bold rounded-xl shadow-lg flex items-center justify-center gap-2"
            >
              Voir le Groupe
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-error-container/20">
              <span className="material-symbols-outlined text-3xl text-error">error</span>
            </div>
            <h2 className="font-headline font-bold text-2xl text-on-surface">Code invalide</h2>
            <p className="text-on-surface-variant">
              Le code <strong>{code}</strong> n&apos;existe pas ou a expiré.
            </p>
            <Link
              href="/groups"
              className="text-primary font-bold hover:underline inline-flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              Retour aux groupes
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
