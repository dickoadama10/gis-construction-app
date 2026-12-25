import React, { useEffect, useMemo, useState } from 'react';
import { BadgePercent } from 'lucide-react';
import { Product, PublicActivityEvent } from '../types/app';
import { fetchSqlPublicActivity } from '../services/sqlApiService';

interface PromosPageProps {
  products: Product[];
}

function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date inconnue'
    : date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
}

export const PromosPage: React.FC<PromosPageProps> = ({ products }) => {
  const [activity, setActivity] = useState<PublicActivityEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchSqlPublicActivity()
      .then((events) => {
        if (active) setActivity(events);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Impossible de charger les promotions.'
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const promotions = useMemo(() => {
    const latestByProduct = new Map<
      string,
      { retail?: PublicActivityEvent; wholesale?: PublicActivityEvent }
    >();
    [...activity]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .forEach((event) => {
        if (event.type !== 'price_change' || !event.productId) return;
        const latest = latestByProduct.get(event.productId) ?? {};
        if (
          !latest.retail &&
          event.oldRetailPriceFcfa !== undefined &&
          event.newRetailPriceFcfa !== undefined &&
          event.oldRetailPriceFcfa !== event.newRetailPriceFcfa
        ) {
          latest.retail = event;
        }
        if (
          !latest.wholesale &&
          event.oldWholesalePriceFcfa !== undefined &&
          event.newWholesalePriceFcfa !== undefined &&
          event.oldWholesalePriceFcfa !== event.newWholesalePriceFcfa
        ) {
          latest.wholesale = event;
        }
        latestByProduct.set(event.productId, latest);
      });

    return [...latestByProduct.entries()].flatMap(([productId, latest]) => {
      const product = products.find((item) => item.id === productId);
      if (!product) return [];
      const retailDiscount =
        latest.retail?.newRetailPriceFcfa === product.priceFcfa &&
        latest.retail.oldRetailPriceFcfa !== undefined &&
        latest.retail.oldRetailPriceFcfa > product.priceFcfa
          ? latest.retail.oldRetailPriceFcfa - product.priceFcfa
          : 0;
      const wholesaleDiscount =
        latest.wholesale?.newWholesalePriceFcfa ===
          product.wholesalePriceFcfa &&
        latest.wholesale.oldWholesalePriceFcfa !== undefined &&
        latest.wholesale.oldWholesalePriceFcfa > product.wholesalePriceFcfa
          ? latest.wholesale.oldWholesalePriceFcfa -
            product.wholesalePriceFcfa
          : 0;
      if (retailDiscount === 0 && wholesaleDiscount === 0) return [];
      const event =
        latest.retail && latest.wholesale
          ? new Date(latest.retail.createdAt).getTime() >
            new Date(latest.wholesale.createdAt).getTime()
            ? latest.retail
            : latest.wholesale
          : latest.retail ?? latest.wholesale;
      if (!event) return [];
      return [
        {
          event,
          product,
          retailDiscount,
          wholesaleDiscount,
          oldRetailPriceFcfa:
            retailDiscount > 0 ? latest.retail?.oldRetailPriceFcfa ?? null : null,
          oldWholesalePriceFcfa:
            wholesaleDiscount > 0
              ? latest.wholesale?.oldWholesalePriceFcfa ?? null
              : null,
        },
      ];
    });
  }, [activity, products]);

  return (
    <section className="max-w-5xl mx-auto p-6 space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D9531E]">
          Prix en baisse
        </p>
        <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-white mt-1">
          Promotions
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
          Les produits affichés ici ont une baisse de prix enregistrée.
        </p>
      </header>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 text-red-800 p-4 text-sm">
          {error}
        </p>
      )}
      {isLoading ? (
        <p className="text-sm text-slate-500">Chargement des promotions…</p>
      ) : promotions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
          <BadgePercent className="w-8 h-8 mx-auto text-slate-400" />
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Aucune baisse de prix active pour le moment.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {promotions.map(
            ({
              event,
              product,
              retailDiscount,
              wholesaleDiscount,
              oldRetailPriceFcfa,
              oldWholesalePriceFcfa,
            }) => (
              <article
                key={event.id}
                className="rounded-xl border border-orange-200 dark:border-orange-900 bg-white dark:bg-slate-900 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#D9531E]">
                      Offre en cours
                    </p>
                    <h2 className="mt-1 font-semibold text-slate-900 dark:text-white">
                      {product.name}
                    </h2>
                  </div>
                  <BadgePercent className="w-5 h-5 shrink-0 text-[#D9531E]" />
                </div>
                <div className="mt-4 space-y-2 text-sm">
                  {retailDiscount > 0 &&
                    oldRetailPriceFcfa !== null && (
                    <p>
                      Détail :{' '}
                      <span className="line-through text-slate-500">
                        {formatPrice(oldRetailPriceFcfa ?? 0)}
                      </span>{' '}
                      <strong className="text-[#D9531E]">
                        {formatPrice(product.priceFcfa)}
                      </strong>
                    </p>
                  )}
                  {wholesaleDiscount > 0 &&
                    oldWholesalePriceFcfa !== null && (
                    <p>
                      Gros :{' '}
                      <span className="line-through text-slate-500">
                        {formatPrice(oldWholesalePriceFcfa ?? 0)}
                      </span>{' '}
                      <strong className="text-[#D9531E]">
                        {formatPrice(product.wholesalePriceFcfa)}
                      </strong>
                    </p>
                  )}
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Mise à jour le {formatDate(event.createdAt)}
                </p>
              </article>
            )
          )}
        </div>
      )}
    </section>
  );
};
