
function Card({
  children,
  className = "",
  style = {},
  hover = false,
  glass = false,
  onClick,
  ...props
}) {
  const baseStyle = {
    background: glass ? "rgba(15, 23, 42, 0.75)" : "var(--bg-surface)",
    border: "1px solid var(--border-subtle)",
    borderRadius: "var(--radius-xl)",
    padding: "24px",
    boxShadow: "var(--shadow-md)",
    backdropFilter: glass ? "blur(12px)" : "none",
    transition: "all var(--transition-base)",
    cursor: onClick ? "pointer" : "default",
    ...style,
  };

  return (
    <div
      className={`ui-card ${hover ? "ui-card-hover" : ""} ${className}`}
      style={baseStyle}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
