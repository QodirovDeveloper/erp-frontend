import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  onChange: (page: number) => void;
}

// Ko'p sahifada: 1 ... 4 5 6 ... 10
const getPages = (page: number, totalPages: number) => {
  const pages: (number | string)[] = [];

  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i);
    } else if (Math.abs(i - page) === 2) {
      pages.push(`dots-${i}`);
    }
  }

  return pages;
};

const arrowClass =
  "rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

export const Pagination = ({
  page,
  limit,
  total,
  onChange,
}: PaginationProps) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 sm:flex-row">
      <p className="text-xs text-slate-500">
        Jami {total} tadan {from}&ndash;{to} ko&apos;rsatilmoqda
      </p>

      <nav aria-label="Sahifalar" className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Oldingi sahifa"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className={arrowClass}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {getPages(page, totalPages).map((item) =>
          typeof item === "number" ? (
            <button
              key={item}
              type="button"
              aria-current={item === page ? "page" : undefined}
              onClick={() => onChange(item)}
              className={`h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition ${
                item === page
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {item}
            </button>
          ) : (
            <span key={item} className="px-1 text-xs text-slate-400">
              ...
            </span>
          ),
        )}

        <button
          type="button"
          aria-label="Keyingi sahifa"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          className={arrowClass}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
};
