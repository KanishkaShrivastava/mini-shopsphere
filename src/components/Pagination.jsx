"use client";

import { useRouter, useSearchParams } from "next/navigation";

function getPageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from(
      { length: totalPages },
      (_, index) => index + 1
    );
  }

  const items = [1];

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) {
    items.push("ellipsis-start");
  }

  for (let page = start; page <= end; page += 1) {
    items.push(page);
  }

  if (end < totalPages - 1) {
    items.push("ellipsis-end");
  }

  items.push(totalPages);

  return items;
}

export default function Pagination({
  currentPage,
  totalPages,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  if (totalPages <= 1) {
    return null;
  }

  const goToPage = (page) => {
    const params = new URLSearchParams(
      searchParams.toString()
    );

    params.set("page", String(page));

    router.push(`/products?${params.toString()}`);
  };

  const pageItems = getPageItems(
    currentPage,
    totalPages
  );

  const buttonStyle =
    "rounded-lg border border-gray-300 dark:border-gray-600 " +
    "bg-white dark:bg-gray-800 " +
    "text-gray-700 dark:text-gray-200 " +
    "hover:bg-gray-50 dark:hover:bg-gray-700 " +
    "px-3 py-1.5 text-sm font-medium " +
    "disabled:cursor-not-allowed disabled:opacity-50 " +
    "cursor-pointer transition-colors";

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage <= 1}
        className={buttonStyle}
      >
        Previous
      </button>

      {pageItems.map((item) =>
        typeof item === "string" ? (
          <span
            key={item}
            className="px-2 text-sm text-gray-500 dark:text-gray-400"
          >
            &hellip;
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => goToPage(item)}
            aria-current={
              item === currentPage ? "page" : undefined
            }
            className={
              item === currentPage
                ? "rounded-lg bg-blue-600 dark:bg-blue-500 px-3 py-1.5 text-sm font-medium text-white cursor-pointer"
                : buttonStyle
            }
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => goToPage(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className={buttonStyle}
      >
        Next
      </button>
    </nav>
  );
}