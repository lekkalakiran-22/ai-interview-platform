import Button from "./Button";

function EmptyState({
  icon: Icon,
  title = "No data available",
  description = "Get started by taking action below.",
  actionLabel = "",
  onAction,
  className = "",
  style = {},
}) {
  return (
    <div
      className={`ui-empty-state ${className}`}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "60px 24px",
        background: "var(--bg-surface)",
        border: "1px dashed var(--border-default)",
        borderRadius: "var(--radius-2xl)",
        ...style,
      }}
    >
      {Icon && (
        <div
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "var(--radius-xl)",
            background: "rgba(99, 102, 241, 0.1)",
            color: "var(--primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "24px",
            marginBottom: "16px",
          }}
        >
          {typeof Icon === "function" ? <Icon /> : Icon}
        </div>
      )}
      <h3 style={{ fontSize: "18px", color: "#f8fafc", marginBottom: "8px" }}>{title}</h3>
      <p style={{ color: "var(--text-muted)", maxWidth: "440px", fontSize: "14px", lineHeight: 1.5, marginBottom: actionLabel ? "20px" : "0" }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
