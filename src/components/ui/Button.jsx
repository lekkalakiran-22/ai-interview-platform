import { forwardRef } from "react";

const Button = forwardRef(function Button(
  {
    children,
    variant = "primary",
    size = "md",
    loading = false,
    disabled = false,
    icon: Icon,
    iconRight: IconRight,
    className = "",
    style = {},
    ...props
  },
  ref
) {
  const baseStyles = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    fontFamily: "var(--sans)",
    fontWeight: "500",
    borderRadius: "var(--radius-md)",
    cursor: disabled || loading ? "not-allowed" : "pointer",
    transition: "all var(--transition-base)",
    border: "1px solid transparent",
    outline: "none",
    userSelect: "none",
    whiteSpace: "nowrap",
    textDecoration: "none",
    opacity: disabled ? 0.55 : 1,
  };

  const sizeStyles = {
    sm: {
      padding: "6px 12px",
      fontSize: "13px",
      height: "32px",
    },
    md: {
      padding: "9px 18px",
      fontSize: "14px",
      height: "40px",
    },
    lg: {
      padding: "12px 24px",
      fontSize: "16px",
      height: "48px",
    },
  };

  const variantStyles = {
    primary: {
      background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
      color: "#ffffff",
      borderColor: "rgba(255, 255, 255, 0.15)",
      boxShadow: "0 2px 10px rgba(99, 102, 241, 0.25)",
    },
    secondary: {
      background: "#1e293b",
      color: "#f8fafc",
      borderColor: "var(--border-default)",
    },
    outline: {
      background: "transparent",
      color: "#f8fafc",
      borderColor: "var(--border-default)",
    },
    ghost: {
      background: "transparent",
      color: "var(--text-muted)",
      borderColor: "transparent",
    },
    danger: {
      background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
      color: "#ffffff",
      borderColor: "rgba(255, 255, 255, 0.15)",
      boxShadow: "0 2px 10px rgba(239, 68, 68, 0.25)",
    },
    success: {
      background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
      color: "#ffffff",
      borderColor: "rgba(255, 255, 255, 0.15)",
      boxShadow: "0 2px 10px rgba(16, 185, 129, 0.25)",
    },
  };

  const combinedStyle = {
    ...baseStyles,
    ...(sizeStyles[size] || sizeStyles.md),
    ...(variantStyles[variant] || variantStyles.primary),
    ...style,
  };

  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`ui-btn ui-btn-${variant} ${className}`}
      style={combinedStyle}
      {...props}
    >
      {loading && (
        <span
          style={{
            display: "inline-block",
            width: size === "sm" ? "12px" : "16px",
            height: size === "sm" ? "12px" : "16px",
            border: "2px solid rgba(255, 255, 255, 0.3)",
            borderTopColor: "#ffffff",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
            marginRight: "4px",
          }}
        />
      )}
      {!loading && Icon && (
        <span style={{ display: "flex", alignItems: "center", fontSize: size === "sm" ? "13px" : "16px" }}>
          {typeof Icon === "function" ? <Icon /> : Icon}
        </span>
      )}
      <span>{children}</span>
      {!loading && IconRight && (
        <span style={{ display: "flex", alignItems: "center", fontSize: size === "sm" ? "13px" : "16px" }}>
          {typeof IconRight === "function" ? <IconRight /> : IconRight}
        </span>
      )}
    </button>
  );
});

export default Button;
