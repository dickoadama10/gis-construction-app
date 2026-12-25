import React from 'react';
import { Clock, CreditCard, Mail, MapPin, Phone } from 'lucide-react';
import { PaymentMethod, StoreSettings } from '../types/app';

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  especes: 'Espèces',
  orange_money: 'Orange Money',
  wave: 'Wave',
  mtn_momo: 'MTN MoMo',
};

interface InfoPageProps {
  settings: StoreSettings;
}

export const InfoPage: React.FC<InfoPageProps> = ({ settings }) => (
  <section className="max-w-4xl mx-auto p-6 space-y-6">
    <header>
      <p className="text-xs font-semibold uppercase tracking-wider text-[#D9531E]">
        Informations pratiques
      </p>
      <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white mt-1">
        {settings.poster.companyName}
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
        {settings.poster.tagline}
      </p>
    </header>

    <div className="grid gap-4 sm:grid-cols-2">
      <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <h2 className="font-semibold flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#D9531E]" />
          Adresse
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {settings.poster.location}
        </p>
      </article>

      <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <h2 className="font-semibold flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#D9531E]" />
          Horaires
        </h2>
        <dl className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <div className="flex justify-between gap-3">
            <dt>Du lundi au vendredi</dt>
            <dd>{settings.hoursWeekdays}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Samedi</dt>
            <dd>{settings.hoursSaturday}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Dimanche</dt>
            <dd>{settings.hoursSunday}</dd>
          </div>
        </dl>
      </article>

      <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <h2 className="font-semibold flex items-center gap-2">
          <Phone className="w-4 h-4 text-[#D9531E]" />
          Nous contacter
        </h2>
        <div className="space-y-2 text-sm">
          {settings.poster.phones.map((phone) => (
            <a
              key={phone}
              href={`tel:${phone.replace(/[^\d+]/g, '')}`}
              className="block text-slate-600 dark:text-slate-300 hover:text-[#D9531E]"
            >
              {phone}
            </a>
          ))}
          <a
            href={`mailto:${settings.email}`}
            className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-[#D9531E]"
          >
            <Mail className="w-4 h-4" />
            {settings.email}
          </a>
        </div>
      </article>

      <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <h2 className="font-semibold flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#D9531E]" />
          Paiements acceptés
        </h2>
        <ul className="flex flex-wrap gap-2">
          {settings.acceptedPayments.map((payment) => (
            <li
              key={payment}
              className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
            >
              {PAYMENT_LABELS[payment]}
            </li>
          ))}
        </ul>
      </article>
    </div>
  </section>
);
