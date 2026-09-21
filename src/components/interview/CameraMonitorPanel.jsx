import { FaVideo, FaVideoSlash, FaCheckCircle, FaExclamationTriangle, FaUserCheck, FaUserSlash, FaUsers } from "react-icons/fa";
import Badge from "../ui/Badge";

/**
 * Live Camera Monitoring Cockpit Component.
 * - Displays mirror-mode live feed or professional paused placeholder.
 * - Renders dynamic face detection status badges (One face, No face, Multiple people).
 * - Provides inline camera pause / resume controls.
 */
function CameraMonitorPanel({
  videoRef,
  cameraActive,
  faceStatus,
  faceCount,
  onToggleCamera,
}) {
  return (
    <div
      className="camera-monitor-panel"
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-xl)",
        padding: "16px",
        boxShadow: "var(--shadow-sm)",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      {/* Header with Camera Status & Toggle */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {cameraActive ? (
            <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "600", color: "#34d399" }}>
              <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#34d399", boxShadow: "0 0 8px #34d399" }} />
              Camera Active
            </span>
          ) : (
            <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "600", color: "var(--text-dim)" }}>
              <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--text-dim)" }} />
              Camera Disabled
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleCamera}
          title={cameraActive ? "Pause Camera Monitoring" : "Resume Camera Monitoring"}
          style={{
            background: cameraActive ? "rgba(239, 68, 68, 0.1)" : "rgba(139, 92, 246, 0.15)",
            border: `1px solid ${cameraActive ? "rgba(239, 68, 68, 0.25)" : "rgba(139, 92, 246, 0.3)"}`,
            color: cameraActive ? "#f87171" : "#c4b5fd",
            borderRadius: "var(--radius-md)",
            padding: "6px 10px",
            fontSize: "12px",
            fontWeight: "600",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            cursor: "pointer",
            transition: "all var(--transition-fast)",
          }}
        >
          {cameraActive ? (
            <>
              <FaVideoSlash style={{ fontSize: "11px" }} /> Pause
            </>
          ) : (
            <>
              <FaVideo style={{ fontSize: "11px" }} /> Turn On
            </>
          )}
        </button>
      </div>

      {/* Video Viewport / Disabled Placeholder */}
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "4 / 3",
          borderRadius: "var(--radius-lg)",
          overflow: "hidden",
          background: "#050811",
          border: "1px solid var(--border-subtle)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Hidden/Active HTML5 Video element */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: "scaleX(-1)", // Mirror mode for natural candidate feedback
            display: cameraActive ? "block" : "none",
          }}
        />

        {/* Professional Placeholder when camera is inactive */}
        {!cameraActive && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              padding: "20px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--text-dim)",
                fontSize: "20px",
              }}
            >
              <FaVideoSlash />
            </div>
            <div>
              <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>
                Camera Feed Paused
              </div>
              <div style={{ fontSize: "11px", color: "var(--text-dim)", marginTop: "2px" }}>
                Session proceeding without live video
              </div>
            </div>
          </div>
        )}

        {/* Live Detection Overlay Pill inside video */}
        {cameraActive && (
          <div
            style={{
              position: "absolute",
              bottom: "10px",
              left: "10px",
              right: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              pointerEvents: "none",
            }}
          >
            {faceStatus === "ONE_FACE" && (
              <Badge variant="success" size="sm" dot>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <FaUserCheck style={{ fontSize: "10px" }} /> Face detected
                </span>
              </Badge>
            )}

            {faceStatus === "NO_FACE" && (
              <Badge variant="danger" size="sm" dot>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <FaUserSlash style={{ fontSize: "10px" }} /> Face not detected
                </span>
              </Badge>
            )}

            {faceStatus === "MULTIPLE_FACES" && (
              <Badge variant="warning" size="sm" dot>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <FaUsers style={{ fontSize: "10px" }} /> Multiple people detected ({faceCount})
                </span>
              </Badge>
            )}

            {faceStatus === "INITIALIZING" && (
              <Badge variant="purple" size="sm">
                Calibrating...
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Observation Summary Footer Note */}
      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", color: "var(--text-muted)" }}>
        {cameraActive ? (
          <>
            <FaCheckCircle style={{ color: "#34d399", fontSize: "10px", flexShrink: 0 }} />
            <span>Local privacy mode: camera processed on-device</span>
          </>
        ) : (
          <>
            <FaExclamationTriangle style={{ color: "#fbbf24", fontSize: "10px", flexShrink: 0 }} />
            <span>Camera monitoring is optional for this interview</span>
          </>
        )}
      </div>
    </div>
  );
}

export default CameraMonitorPanel;
