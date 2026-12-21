"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { Pagination } from "@/components/Pagination";
import { PeriodFilter } from "@/components/PeriodFilter";
import type { Incoming } from "@/domain/entities/Incoming";
import type { PaginationMeta } from "@/domain/entities/Pagination";
import type { Period } from "@/domain/repositories/ListOptions";
import { formatCents } from "@/lib/money";
import { formatIsoDate } from "@/lib/date";
import { useListQueryParams } from "@/hooks/useListQueryParams";
import { getIncomingRepository, getTokenStore } from "@/infrastructure/api/client";
import { deleteIncoming, listIncomings } from "@/usecases/incoming";

export default function IncomingsPage() {
  return (
    <Suspense fallback={<ListLoading />}>
      <IncomingsListPage />
    </Suspense>
  );
}

function IncomingsListPage() {
  const { page, period, navigate } = useListQueryParams();
  const [incomings, setIncomings] = useState<Incoming[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadCount, setReloadCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setIsLoading(true);
      try {
        const result = await listIncomings(getIncomingRepository(), getTokenStore(), { period, page });
        if (ignore) return;
        setIncomings(result.items);
        const actualPage = result.meta.totalPages === 0 ? 1 : result.meta.page;
        setMeta({ ...result.meta, page: actualPage });
        if (actualPage !== page) navigate(actualPage, period, "replace");
        setError(null);
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Falha ao carregar entradas");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [period, page, reloadCount, navigate]);

  const handleDelete = async (incoming: Incoming) => {
    if (!window.confirm(`Excluir a entrada "${incoming.origin}"?`)) return;
    try {
      await deleteIncoming(getIncomingRepository(), getTokenStore(), incoming.id);
      setIsLoading(true);
      if (incomings.length === 1 && page > 1) {
        navigate(page - 1, period);
      } else {
        setReloadCount((count) => count + 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao excluir entrada");
    }
  };

  const handlePeriodChange = (value: Period | undefined) => {
    if (value === period && page === 1) return;
    setIsLoading(true);
    navigate(1, value);
  };

  const handlePageChange = (value: number) => {
    if (value === page) return;
    setIsLoading(true);
    navigate(value, period);
  };

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Entradas</h1>
          <Link
            href="/incomings/new"
            className="rounded-full bg-sky-700 px-6 py-2 text-white hover:bg-sky-800"
          >
            Nova entrada
          </Link>
        </div>

        <PeriodFilter value={period} onChange={handlePeriodChange} />

        {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <div className="rounded-xl bg-white p-6 shadow-sm space-y-4">
          {isLoading ? (
            <p>Carregando...</p>
          ) : incomings.length === 0 ? (
            <p className="text-zinc-600">Nenhuma entrada no período.</p>
          ) : (
            <ul className="divide-y divide-zinc-200">
              {incomings.map((incoming) => (
                <li key={incoming.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{incoming.origin}</p>
                    <p className="text-sm text-zinc-600">{formatIsoDate(incoming.date)}</p>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                    <span className="font-medium">{formatCents(incoming.amountCents)}</span>
                    <Link
                      href={`/incomings/${incoming.id}/edit`}
                      className="text-zinc-900 underline"
                    >
                      Editar
                    </Link>
                    <button onClick={() => handleDelete(incoming)} className="text-red-600 underline">
                      Excluir
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {meta && !isLoading && <Pagination meta={meta} onPageChange={handlePageChange} />}
        </div>
      </div>
    </main>
  );
}

function ListLoading() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <p>Carregando...</p>
      </div>
    </main>
  );
}
