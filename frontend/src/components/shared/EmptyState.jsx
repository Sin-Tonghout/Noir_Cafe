import { CoffeeIcon } from "./Icons";

export default function EmptyState({
  icon = null,
  title = "Nothing here yet",
  description = "",
  action = null,
}) {
  return (
    <div className="cn-empty-state">
      <div className="cn-empty-icon">{icon || <CoffeeIcon size={22} />}</div>
      <h3 className="cn-empty-title">{title}</h3>
      {description && <p className="cn-empty-desc">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}