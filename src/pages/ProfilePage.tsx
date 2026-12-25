import React from 'react';
import { LogIn, LogOut, UserRound } from 'lucide-react';
import { ROLE_LABELS, UserRole } from '../types/app';

interface ProfilePageProps {
  isAuthenticated: boolean;
  name: string;
  email: string;
  role: UserRole;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  isAuthenticated,
  name,
  email,
  role,
  onSignIn,
  onSignOut,
}) => (
  <section className="max-w-2xl mx-auto p-6">
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <UserRound className="w-5 h-5 text-[#D9531E]" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D9531E]">
            Mon profil
          </p>
          <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
            {isAuthenticated ? name : 'Visiteur'}
          </h1>
        </div>
      </div>

      {isAuthenticated ? (
        <>
          <dl className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
            <div className="py-3">
              <dt className="text-xs text-slate-500">Adresse e-mail</dt>
              <dd className="mt-1 text-sm text-slate-900 dark:text-white">
                {email || 'Non renseignée'}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-xs text-slate-500">Rôle</dt>
              <dd className="mt-1 text-sm text-slate-900 dark:text-white">
                {ROLE_LABELS[role]}
              </dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={onSignOut}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </button>
        </>
      ) : (
        <div className="mt-5 space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Connectez-vous avec Google pour afficher les informations de votre compte.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F2342] text-white text-sm font-semibold hover:bg-[#1A355E]"
          >
            <LogIn className="w-4 h-4" />
            Connexion Google
          </button>
        </div>
      )}
    </div>
  </section>
);
