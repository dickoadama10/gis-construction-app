import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import { Archive, MapPin, Pencil, Plus, RefreshCw, Warehouse } from 'lucide-react';
import {
  LandListing,
  Product,
  PublicActivityEvent,
  StoreSettings,
} from '../types/app';
import {
  fetchSqlLandListings,
  fetchSqlLandListingsForAdmin,
  fetchSqlPublicActivity,
  saveSqlLandListing,
} from '../services/sqlApiService';

interface NewsPageProps {
  products: Product[];
  settings: StoreSettings;
  canManageLandListings: boolean;
}

interface ListingForm {
  title: string;
  location: string;
  priceFcfa: string;
  description: string;
  contactPhone: string;
  isPublished: boolean;
}

const EMPTY_FORM: ListingForm = {
  title: '',
  location: '',
  priceFcfa: '',
  description: '',
  contactPhone: '',
  isPublished: true,
};

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date inconnue'
    : date.toLocaleString('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Une erreur est survenue pendant le chargement des actualités.';
}

async function loadNewsData(
  canManageLandListings: boolean
): Promise<[PublicActivityEvent[], LandListing[]]> {
  return Promise.all([
    fetchSqlPublicActivity(),
    canManageLandListings
      ? fetchSqlLandListingsForAdmin()
      : fetchSqlLandListings(),
  ]);
}

export const NewsPage: React.FC<NewsPageProps> = ({
  products,
  settings,
  canManageLandListings,
}) => {
  const [activity, setActivity] = useState<PublicActivityEvent[]>([]);
  const [listings, setListings] = useState<LandListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingListing, setEditingListing] = useState<LandListing | null>(null);
  const [form, setForm] = useState<ListingForm>(() => ({
    ...EMPTY_FORM,
    contactPhone: settings.poster.phones[0],
  }));

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    void loadNewsData(canManageLandListings)
      .then(([nextActivity, nextListings]) => {
        if (!active) return;
        setActivity(nextActivity);
        setListings(nextListings);
      })
      .catch((err: unknown) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [canManageLandListings]);

  const lowStockProducts = useMemo(
    () =>
      products
        .filter(
          (product) =>
            !product.inStock ||
            product.stockQty <= product.criticalStockThreshold
        )
        .sort((a, b) => a.stockQty - b.stockQty),
    [products]
  );

  const recentActivity = useMemo(
    () =>
      [...activity].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [activity]
  );

  const startEdit = (listing: LandListing) => {
    setEditingListing(listing);
    setForm({
      title: listing.title,
      location: listing.location,
      priceFcfa: String(listing.priceFcfa),
      description: listing.description,
      contactPhone: listing.contactPhone,
      isPublished: listing.isPublished,
    });
    setError(null);
  };

  const resetForm = () => {
    setEditingListing(null);
    setForm({
      ...EMPTY_FORM,
      contactPhone: settings.poster.phones[0],
    });
  };

  const handleSaveListing = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const priceFcfa = Number(form.priceFcfa);
    if (!Number.isSafeInteger(priceFcfa) || priceFcfa <= 0) {
      setError('Le prix doit être un montant entier supérieur à zéro.');
      return;
    }

    setIsSaving(true);
    setError(null);
    const now = new Date().toISOString();
    const listing: LandListing = {
      id:
        editingListing?.id ??
        `terrain-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: form.title.trim(),
      location: form.location.trim(),
      priceFcfa,
      description: form.description.trim(),
      contactPhone: form.contactPhone.trim(),
      isPublished: form.isPublished,
      createdAt: editingListing?.createdAt ?? now,
      updatedAt: now,
    };

    try {
      await saveSqlLandListing(listing, !editingListing);
      const [nextActivity, nextListings] = await loadNewsData(
        canManageLandListings
      );
      setActivity(nextActivity);
      setListings(nextListings);
      resetForm();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const togglePublication = async (listing: LandListing) => {
    setIsSaving(true);
    setError(null);
    try {
      await saveSqlLandListing(
        { ...listing, isPublished: !listing.isPublished },
        false
      );
      const [nextActivity, nextListings] = await loadNewsData(
        canManageLandListings
      );
      setActivity(nextActivity);
      setListings(nextListings);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="max-w-5xl mx-auto p-6 space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D9531E]">
          Prix, stocks et terrains
        </p>
        <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white mt-1">
          Actualités
        </h1>
      </header>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 text-red-800 p-4 text-sm">
          {error}
        </p>
      )}
      {isLoading ? (
        <p className="text-sm text-slate-500">Chargement des actualités…</p>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              Nouveaux prix et réapprovisionnements
            </h2>
            {recentActivity.length === 0 ? (
              <p className="text-sm text-slate-500">
                Aucune nouvelle mise à jour pour le moment.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {recentActivity.map((event) => (
                  <article
                    key={event.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#D9531E]">
                      {event.type === 'price_change'
                        ? 'Nouveau prix'
                        : 'Réapprovisionnement'}
                    </p>
                    <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">
                      {event.productName ??
                        event.detail ??
                        'Mise à jour des stocks'}
                    </h3>
                    {event.type === 'price_change' ? (
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        {event.newRetailPriceFcfa !== undefined &&
                          `Détail : ${formatPrice(event.newRetailPriceFcfa)}`}
                        {event.newRetailPriceFcfa !== undefined &&
                          event.newWholesalePriceFcfa !== undefined &&
                          ' · '}
                        {event.newWholesalePriceFcfa !== undefined &&
                          `Gros : ${formatPrice(event.newWholesalePriceFcfa)}`}
                      </p>
                    ) : (
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        {event.productName
                          ? 'Stock réapprovisionné'
                          : event.detail}
                      </p>
                    )}
                    <time
                      dateTime={event.createdAt}
                      className="mt-3 block text-xs text-slate-500"
                    >
                      {formatDate(event.createdAt)}
                    </time>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              Stocks faibles ou indisponibles
            </h2>
            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-slate-500">
                Aucun produit n’est actuellement sous son seuil critique.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {lowStockProducts.map((product) => (
                  <article
                    key={product.id}
                    className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900 rounded-xl p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      {product.inStock ? 'Stock faible' : 'Indisponible'}
                    </p>
                    <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {product.stockQty} {product.unitLabel} en stock · seuil{' '}
                      {product.criticalStockThreshold}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#D9531E]" />
              <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                Terrains en vente
              </h2>
            </div>
            {listings.length === 0 ? (
              <p className="text-sm text-slate-500">
                Aucune annonce de terrain publiée pour le moment.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {listings.map((listing) => (
                  <article
                    key={listing.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                          {listing.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                          {listing.location}
                        </p>
                      </div>
                      {canManageLandListings && (
                        <span
                          className={`text-xs font-semibold ${
                            listing.isPublished
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {listing.isPublished ? 'Publié' : 'Archivé'}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-lg font-bold text-[#D9531E]">
                      {formatPrice(listing.priceFcfa)}
                    </p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                      {listing.description}
                    </p>
                    <a
                      href={`tel:${listing.contactPhone.replace(/[^\d+]/g, '')}`}
                      className="mt-4 inline-flex text-sm font-semibold text-[#D9531E] hover:underline"
                    >
                      Contacter : {listing.contactPhone}
                    </a>
                    {canManageLandListings && (
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                        <button
                          type="button"
                          onClick={() => startEdit(listing)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Modifier
                        </button>
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => void togglePublication(listing)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold disabled:opacity-50"
                        >
                          {listing.isPublished ? (
                            <Archive className="w-3.5 h-3.5" />
                          ) : (
                            <RefreshCw className="w-3.5 h-3.5" />
                          )}
                          {listing.isPublished ? 'Archiver' : 'Publier'}
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {canManageLandListings && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Warehouse className="w-5 h-5 text-[#D9531E]" />
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              {editingListing ? 'Modifier le terrain' : 'Ajouter un terrain'}
            </h2>
          </div>
          <form onSubmit={handleSaveListing} className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium">Titre *</span>
              <input
                required
                maxLength={120}
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({ ...current, title: event.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Localisation *</span>
              <input
                required
                maxLength={200}
                value={form.location}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    location: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Prix en FCFA *</span>
              <input
                required
                type="number"
                min="1"
                step="1"
                value={form.priceFcfa}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    priceFcfa: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Téléphone de contact *</span>
              <input
                required
                type="tel"
                minLength={8}
                maxLength={30}
                value={form.contactPhone}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    contactPhone: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2"
              />
            </label>
            <label className="space-y-1 text-sm sm:col-span-2">
              <span className="font-medium">Description *</span>
              <textarea
                required
                minLength={5}
                maxLength={2000}
                rows={4}
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2"
              />
            </label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    isPublished: event.target.checked,
                  }))
                }
              />
              Publier immédiatement
            </label>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F2342] text-white text-sm font-semibold disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                {isSaving
                  ? 'Enregistrement…'
                  : editingListing
                    ? 'Enregistrer les modifications'
                    : 'Enregistrer le terrain'}
              </button>
              {editingListing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold"
                >
                  Annuler
                </button>
              )}
            </div>
          </form>
        </section>
      )}
    </section>
  );
};
