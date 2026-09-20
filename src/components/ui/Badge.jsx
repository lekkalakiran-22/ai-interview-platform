
function Badge({
  children,
  variant = "default",
  size = "md",
  className = "",
  style = {},
  icon: Icon,
}) {
  const variantStyles = {
    default: {
      background: "rgba(148, 163, 184, 0.12)",
      color: "var(--text-secondary)",
      border: "1px solid rgba(148, 163, 184, 0.2)",
    },
    primary: {
      background: "rgba(99, 102, 241, 0.12)",
      color: "#818cf8",
      border: "1px solid rgba(99, 102, 241, 0.25)",
    },
    success: {
      background: "var(--success-bg)",
      color: "#34d399",
      border: "1px solid var(--success-border)",
    },
    warning: {
      background: "var(--warning-bg)",
      color: "#fbbf24",
      border: "1px solid var(--warning-border)",
    },
    danger: {
      background: "var(--danger-bg)",
      color: "#f87171",
      border: "1px solid var(--danger-border)",
    },
    purple: {
      background: "rgba(168, 85, 247, 0.12)",
      color: "#c084fc",
      border: "1px solid rgba(168, 85, 247, 0.25)",
    },
  };

  const sizeStyles = {
    sm: { padding: "2px 8px", fontSize: "11px" },
    md: { padding: "4px 10px", fontSize: "12px" },
    lg: { padding: "6px 14px", fontSize: "13px" },
  };

  const combined = {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    fontWeight: "600",
    borderRadius: "var(--radius-full)",
    lineHeight: "1",
    letterSpacing: "0.02em",
    ...(sizeStyles[size] || sizeStyles.md),
    ...(variantStyles[variant] || variantStyles.default),
    ...style,
  };

  return (
    <span className={`ui-badge ui-badge-${variant} ${className}`} style={combined}>
      {Icon && <Icon style={{ fontSize: "0.9em" }} />}
      {children}
    </span>
  );
}

export default Badge;
