import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

function buildPages(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("left-gap");
  for (let page = start; page <= end; page += 1) pages.push(page);
  if (end < total - 1) pages.push("right-gap");

  pages.push(total);
  return pages;
}

export default function Pagination({
  page,
  totalPages,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}) {
  if (total === 0) {
    return null;
  }

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3 text-sm text-base-content/70">
        <span>
          Showing {from}-{to} of {total}
        </span>
        <select
          className="select select-bordered select-sm"
          value={pageSize}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
          aria-label="Items per page"
        >
          {PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={size}>
              {size} / page
            </option>
          ))}
        </select>
      </div>

      {totalPages > 1 && (
        <div className="join">
          <button
            type="button"
            className="join-item btn btn-sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
          >
            <FiChevronLeft />
          </button>

          {buildPages(page, totalPages).map((item) =>
            typeof item === "string" ? (
              <button
                key={item}
                type="button"
                className="join-item btn btn-sm btn-disabled"
              >
                ...
              </button>
            ) : (
              <button
                key={item}
                type="button"
                className={`join-item btn btn-sm ${
                  item === page ? "btn-primary" : ""
                }`}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            className="join-item btn btn-sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
          >
            <FiChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}