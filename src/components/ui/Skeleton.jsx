
function Skeleton({
  width = "100%",
  height = "20px",
  borderRadius = "var(--radius-md)",
  className = "",
  style = {},
}) {
  const baseStyle = {
    width,
    height,
    borderRadius,
    background: "linear-gradient(90deg, #1e293b 0%, #334155 50%, #1e293b 100%)",
    backgroundSize: "200% 100%",
    animation: "shimmer 1.8s infinite linear",
    ...style,
  };

  return <div className={`ui-skeleton ${className}`} style={baseStyle} />;
}

export default Skeleton;
