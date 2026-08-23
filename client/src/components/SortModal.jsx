import React, { useEffect, useMemo, useState } from "react";
import Modal from "./Modal";

const SORT_OPTIONS = [
  { value: "price", label: "Price" },
  { value: "name", label: "Name" },
];

export default function SortModal({
  isOpen,
  onClose,
  onConfirm,
  initialSortBy = "price",
  initialSortOrder = "asc",
}) {
  const [draftSortBy, setDraftSortBy] = useState(initialSortBy);
  const [draftSortOrder, setDraftSortOrder] = useState(initialSortOrder);

  useEffect(() => {
    if (!isOpen) return;
    setDraftSortBy(initialSortBy);
    setDraftSortOrder(initialSortOrder);
  }, [isOpen, initialSortBy, initialSortOrder]);

  const selectedLabel = useMemo(() => {
    if (draftSortBy === "featured") return "Featured";
    return SORT_OPTIONS.find((o) => o.value === draftSortBy)?.label ?? "Price";
  }, [draftSortBy]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Sort options"
      actions={
        <div className="flex items-center justify-between gap-4">
          <span className="text-on-surface-variant font-body-md">{selectedLabel}</span>
          <div className="flex gap-3">
            <button
              type="button"
              className="px-5 py-2 rounded-lg bg-surface-container rounded-lg font-label-sm text-label-sm font-semibold text-on-surface hover:bg-surface-container-high transition-colors"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-5 py-2 rounded-lg bg-primary-container text-on-primary-container font-label-sm text-label-sm font-semibold hover:-translate-y-0.5 transition-transform"
              onClick={() => onConfirm(draftSortBy, draftSortOrder)}
            >
              Confirm
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div>
          <h3 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-3">
            Sort by
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDraftSortBy(opt.value)}
                className={
                  draftSortBy === opt.value
                    ? "px-4 py-3 rounded-xl border border-primary-container bg-primary-container/20 text-on-surface font-semibold hover:-translate-y-0.5 transition-transform"
                    : "px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-primary-container hover:text-on-surface hover:-translate-y-0.5 transition-all"
                }
              >
                {opt.label}
              </button>
            ))}
          </div>

          <p className="mt-3 text-on-surface-variant font-body-md text-sm">
            Tip: we map <span className="font-semibold">Featured</span> to the backend sort supported by <span className="font-semibold">price</span>.
          </p>
        </div>

        <div>
          <h3 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-3">
            Order
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDraftSortOrder("asc")}
              className={
                draftSortOrder === "asc"
                  ? "px-4 py-3 rounded-xl border border-primary-container bg-primary-container/20 text-on-surface font-semibold hover:-translate-y-0.5 transition-transform"
                  : "px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-primary-container hover:text-on-surface hover:-translate-y-0.5 transition-all"
              }
            >
              Ascending
            </button>
            <button
              type="button"
              onClick={() => setDraftSortOrder("desc")}
              className={
                draftSortOrder === "desc"
                  ? "px-4 py-3 rounded-xl border border-primary-container bg-primary-container/20 text-on-surface font-semibold hover:-translate-y-0.5 transition-transform"
                  : "px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-primary-container hover:text-on-surface hover:-translate-y-0.5 transition-all"
              }
            >
              Descending
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

