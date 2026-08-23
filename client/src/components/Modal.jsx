import React from "react";

export default function Modal({ isOpen, onClose, title, children, actions }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/50"
        aria-label="Close modal"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg mx-4 bg-surface-container-lowest rounded-xl shadow-[0px_10px_30px_rgba(0,0,0,0.2)] border border-outline-variant">
        {(title || title === "") && (
          <div className="px-6 pt-6 pb-4">
            {title ? (
              <h2 className="font-headline-md text-headline-md text-on-surface">{title}</h2>
            ) : null}
          </div>
        )}

        <div className={title ? "px-6 pb-4" : "px-6 py-6"}>{children}</div>

        {actions ? (
          <div className="px-6 pb-6">{actions}</div>
        ) : (
          <div className="px-6 pb-6">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-lg bg-surface-container rounded-full font-label-sm text-label-sm font-semibold text-on-surface hover:-translate-y-0.5 transition-transform"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

