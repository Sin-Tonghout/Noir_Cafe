import { useEffect, useId } from "react";
import { XIcon } from "./Icons";

export default function Modal({
  isOpen,
  onClose,
  title,
  size = "md",
  footer = null,
  flush = false,
  showClose = true,
  closeOnBackdrop = true,
  children,
}) {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e) => {
      if (e.key === "Escape" && onClose) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClass =
    size === "sm" ? "cn-modal-sm" : size === "lg" ? "cn-modal-lg" : "cn-modal-md";

  return (
    <div
      className="cn-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget && onClose) {
          onClose();
        }
      }}
    >
      <div
        className={`cn-modal ${sizeClass}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
      >
        {title ? (
          <div className="cn-modal-header">
            <h2 id={titleId} className="cn-modal-title">
              {title}
            </h2>
            {showClose && onClose && (
              <button
                type="button"
                className="cn-btn-icon cn-btn-icon--sm cn-btn-icon--ghost"
                onClick={onClose}
                aria-label="Close dialog"
              >
                <XIcon size={18} />
              </button>
            )}
          </div>
        ) : (
          showClose &&
          onClose && (
            <button
              type="button"
              className="cn-btn-icon cn-btn-icon--sm cn-modal-close-float"
              onClick={onClose}
              aria-label="Close dialog"
            >
              <XIcon size={18} />
            </button>
          )
        )}

        <div className={`cn-modal-body ${flush ? "cn-modal-body--flush" : ""}`}>
          {children}
        </div>

        {footer && <div className="cn-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}