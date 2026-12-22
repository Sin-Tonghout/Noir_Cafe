import { SearchIcon, XIcon } from "./Icons";

export default function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  ariaLabel = "Search",
  className = "",
}) {
  return (
    <div className={`cn-search ${className}`}>
      <span className="cn-search-icon">
        <SearchIcon size={16} />
      </span>
      <input
        type="search"
        className="cn-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value && (
        <button
          type="button"
          className="cn-search-clear"
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          <XIcon size={14} />
        </button>
      )}
    </div>
  );
}