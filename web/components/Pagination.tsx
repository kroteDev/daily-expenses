import type { PaginationMeta } from "@/domain/entities/Pagination";
import { getPaginationItems } from "@/lib/pagination";

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export function Pagination({ meta, onPageChange, disabled = false }: PaginationProps) {
  if (meta.totalPages <= 1) return null;

  const isFirstPage = meta.page <= 1;
  const isLastPage = meta.page >= meta.totalPages;
  const pageItems = getPaginationItems(meta.page, meta.totalPages);

  return (
    <nav
      aria-label="Paginação"
      className="flex flex-col items-center justify-between gap-3 text-sm sm:flex-row"
    >
      <button
        type="button"
        onClick={() => onPageChange(meta.page - 1)}
        disabled={disabled || isFirstPage}
        className="rounded-full border border-zinc-900 px-4 py-2 hover:bg-zinc-100 disabled:opacity-50"
      >
        Anterior
      </button>
      <div className="flex flex-wrap items-center justify-center gap-1" aria-label="Páginas">
        {pageItems.map((item, index) =>
          item === "ellipsis" ? (
            <span key={`ellipsis-${index}`} aria-hidden="true" className="px-1 text-zinc-500">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              disabled={disabled}
              aria-current={item === meta.page ? "page" : undefined}
              aria-label={`Página ${item}`}
              className={
                item === meta.page
                  ? "min-w-9 rounded-full bg-sky-700 px-3 py-2 text-white disabled:opacity-50"
                  : "min-w-9 rounded-full border border-zinc-300 px-3 py-2 hover:bg-zinc-100 disabled:opacity-50"
              }
            >
              {item}
            </button>
          ),
        )}
      </div>
      <span className="text-center text-zinc-600">
        Página {meta.page} de {meta.totalPages} · {meta.total} itens
      </span>
      <button
        type="button"
        onClick={() => onPageChange(meta.page + 1)}
        disabled={disabled || isLastPage}
        className="rounded-full border border-zinc-900 px-4 py-2 hover:bg-zinc-100 disabled:opacity-50"
      >
        Próxima
      </button>
    </nav>
  );
}
