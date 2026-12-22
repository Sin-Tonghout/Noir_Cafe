import Modal from "./Modal";
import Button from "./Button";
import { AlertTriangleIcon } from "./Icons";

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={loading ? undefined : onClose}
      closeOnBackdrop={!loading}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="d-flex align-items-start gap-3">
        <div
          className="cn-feature-icon mb-0 flex-shrink-0"
          style={
            variant === "danger"
              ? { backgroundColor: "var(--cn-danger-bg)", color: "var(--cn-danger)" }
              : undefined
          }
        >
          <AlertTriangleIcon size={20} />
        </div>
        <p className="mb-0" style={{ fontSize: "0.92rem", lineHeight: 1.6 }}>
          {message}
        </p>
      </div>
    </Modal>
  );
}