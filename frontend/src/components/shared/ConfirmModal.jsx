import Modal from "./Modal";

export default function ConfirmModal({
  open,
  title = "Confirm Action",
  message = "Are you sure you want to continue?",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "primary",
  loading = false,
  onConfirm,
  onCancel,
}) {
  const confirmClass =
    variant === "danger" ? "cn-btn cn-btn-danger" : "cn-btn cn-btn-primary";

  return (
    <Modal
      open={open}
      title={title}
      size="sm"
      onClose={loading ? undefined : onCancel}
      footer={
        <>
          <button
            type="button"
            className="cn-btn cn-btn-ghost"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={confirmClass}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Please wait..." : confirmLabel}
          </button>
        </>
      }
    >
      <p className="mb-0 cn-muted">{message}</p>
    </Modal>
  );
}