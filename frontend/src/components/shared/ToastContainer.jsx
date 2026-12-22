import { useToast } from "../../context/ToastContext";
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  InfoIcon,
  XIcon,
} from "./Icons";

function ToastIcon({ type }) {
  if (type === "success") return <CheckCircleIcon size={18} />;
  if (type === "error") return <AlertCircleIcon size={18} />;
  if (type === "warning") return <AlertTriangleIcon size={18} />;
  return <InfoIcon size={18} />;
}

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="cn-toast-region" role="region" aria-label="Notifications" aria-live="polite">
      {toasts.map((item) => (
        <div key={item.id} className={`cn-toast cn-toast-${item.type}`} role="status">
          <span className="cn-toast-icon mt-1 flex-shrink-0">
            <ToastIcon type={item.type} />
          </span>
          <div className="cn-toast-content">
            {item.title && <div className="cn-toast-title">{item.title}</div>}
            {item.message && <div className="cn-toast-message">{item.message}</div>}
          </div>
          <button
            type="button"
            className="cn-toast-close"
            onClick={() => removeToast(item.id)}
            aria-label="Dismiss notification"
          >
            <XIcon size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}