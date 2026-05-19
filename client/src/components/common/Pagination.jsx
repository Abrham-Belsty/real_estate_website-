import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

export default function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;

  const getPages = () => {
    const arr = [];
    const delta = 2;
    for (let i = Math.max(1, page - delta); i <= Math.min(pages, page + delta); i++) arr.push(i);
    if (arr[0] > 1) { arr.unshift('...'); arr.unshift(1); }
    if (arr[arr.length - 1] < pages) { arr.push('...'); arr.push(pages); }
    return arr;
  };

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button onClick={() => onPageChange(page - 1)} disabled={page === 1}
        className="p-2 rounded-lg border border-navy-light text-gray-400 hover:border-gold hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
        <ChevronLeftIcon className="h-5 w-5" />
      </button>

      {getPages().map((p, i) =>
        p === '...' ? (
          <span key={`ellipsis-${i}`} className="px-3 py-2 text-gray-500">…</span>
        ) : (
          <button key={p} onClick={() => onPageChange(p)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              p === page ? 'bg-gold text-white' : 'border border-navy-light text-gray-400 hover:border-gold hover:text-gold'
            }`}>
            {p}
          </button>
        )
      )}

      <button onClick={() => onPageChange(page + 1)} disabled={page === pages}
        className="p-2 rounded-lg border border-navy-light text-gray-400 hover:border-gold hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
        <ChevronRightIcon className="h-5 w-5" />
      </button>
    </div>
  );
}
