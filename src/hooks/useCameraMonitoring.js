import { useState, useRef, useEffect, useCallback } from "react";
import { initFaceDetector, detectFacesInVideo } from "../services/faceDetectionService";

/**
 * Custom hook for Privacy-Preserving Camera & Session Monitoring.
 * - Manages MediaStream lifecycle with guaranteed track cleanup.
 * - Executes 600ms detection ticks with state debouncing (1.8s for missing/multi, 1.2s for return).
 * - Tracks presence percentage, missing face count, multiple face count, and event timeline.
 * - Completely local: zero frames uploaded or sent to Groq/servers.
 */
export function useCameraMonitoring() {
  const [cameraActive, setCameraActive] = useState(false);
  const [permissionState, setPermissionState] = useState("prompt"); // 'prompt' | 'granted' | 'denied' | 'unavailable'
  const [permissionError, setPermissionError] = useState("");
  const [faceStatus, setFaceStatus] = useState("INITIALIZING"); // 'ONE_FACE' | 'NO_FACE' | 'MULTIPLE_FACES' | 'CAMERA_OFF'
  const [faceCount, setFaceCount] = useState(0);

  // Aggregated session statistics
  const [events, setEvents] = useState([]);
  const [faceMissingCount, setFaceMissingCount] = useState(0);
  const [multipleFaceCount, setMultipleFaceCount] = useState(0);
  const [facePresentPercentage, setFacePresentPercentage] = useState(100);

  // References for live stream & interval loops
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);

  // Debouncing & tick tracking refs
  const currentStatusRef = useRef("ONE_FACE");
  const consecutiveTicksRef = useRef({ state: "ONE_FACE", count: 0 });
  const totalTicksRef = useRef(0);
  const presentTicksRef = useRef(0);

  // Stop camera tracks and clear intervals
  const stopCamera = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (streamRef.current) {
      try {
        streamRef.current.getTracks().forEach((track) => {
          track.stop();
        });
      } catch (e) {
        console.warn("Track stop notice:", e.message);
      }
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraActive(false);
    setFaceStatus("CAMERA_OFF");
  }, []);

  // Record a debounced monitoring event
  const logEvent = useCallback((type, note = "") => {
    const newEvent = {
      type,
      timestamp: new Date().toISOString(),
      note,
    };

    setEvents((prev) => [...prev, newEvent]);

    if (type === "FACE_NOT_DETECTED") {
      setFaceMissingCount((c) => c + 1);
    } else if (type === "MULTIPLE_FACES") {
      setMultipleFaceCount((c) => c + 1);
    }
  }, []);

  // Start / request camera access
  const enableCamera = useCallback(async () => {
    // Clear any existing stream before starting a new one
    stopCamera();
    setPermissionError("");

    if (typeof navigator === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setPermissionState("unavailable");
      setPermissionError("Camera API is not supported in this browser.");
      return false;
    }

    try {
      await initFaceDetector();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraActive(true);
      setPermissionState("granted");
      setFaceStatus("ONE_FACE");

      // Attach stream to video element if ready
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }

      logEvent("CAMERA_ENABLED", "Camera feed initialized");
      return true;
    } catch (err) {
      console.warn("Camera request error:", err.name, err.message);
      stopCamera();

      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setPermissionState("denied");
        setPermissionError("Camera access was not granted. You can continue the interview without camera monitoring.");
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        setPermissionState("unavailable");
        setPermissionError("No camera device was detected on your system.");
      } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
        setPermissionState("unavailable");
        setPermissionError("Camera is currently in use by another application.");
      } else {
        setPermissionState("unavailable");
        setPermissionError("Unable to access camera. You can continue without camera monitoring.");
      }
      return false;
    }
  }, [stopCamera, logEvent]);

  // Toggle camera active state during the session
  const toggleCamera = useCallback(() => {
    if (cameraActive) {
      stopCamera();
      logEvent("CAMERA_DISABLED", "Candidate paused camera monitoring");
    } else {
      enableCamera();
    }
  }, [cameraActive, stopCamera, enableCamera, logEvent]);

  // When video element mounts or cameraActive toggles, attach stream
  useEffect(() => {
    if (cameraActive && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraActive]);

  // Face detection loop tick (600ms interval)
  useEffect(() => {
    if (!cameraActive) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(async () => {
      if (!videoRef.current || videoRef.current.readyState < 2) return;

      try {
        const { faceCount: detectedCount, status: detectedStatus } = await detectFacesInVideo(videoRef.current);

        setFaceCount(detectedCount);
        totalTicksRef.current += 1;
        if (detectedStatus === "ONE_FACE") {
          presentTicksRef.current += 1;
        }

        const currentTotal = totalTicksRef.current;
        const currentPresent = presentTicksRef.current;
        if (currentTotal > 0) {
          setFacePresentPercentage(
            Math.max(0, Math.min(100, Math.round((currentPresent / currentTotal) * 100)))
          );
        }

        // Debouncing logic with 600ms tick:
        // - FACE_NOT_DETECTED: 3 consecutive ticks (~1.8s)
        // - MULTIPLE_FACES: 3 consecutive ticks (~1.8s)
        // - FACE_DETECTED: 2 consecutive ticks (~1.2s)
        const tracker = consecutiveTicksRef.current;
        if (tracker.state === detectedStatus) {
          tracker.count += 1;
        } else {
          tracker.state = detectedStatus;
          tracker.count = 1;
        }

        const currentActiveStatus = currentStatusRef.current;

        // Transition: NO_FACE threshold reached
        if (detectedStatus === "NO_FACE" && tracker.count >= 3 && currentActiveStatus !== "NO_FACE") {
          currentStatusRef.current = "NO_FACE";
          setFaceStatus("NO_FACE");
          logEvent("FACE_NOT_DETECTED", "No face detected in camera viewport");
        }

        // Transition: MULTIPLE_FACES threshold reached
        else if (detectedStatus === "MULTIPLE_FACES" && tracker.count >= 3 && currentActiveStatus !== "MULTIPLE_FACES") {
          currentStatusRef.current = "MULTIPLE_FACES";
          setFaceStatus("MULTIPLE_FACES");
          logEvent("MULTIPLE_FACES", "Multiple faces detected in camera viewport");
        }

        // Transition: ONE_FACE threshold reached
        else if (detectedStatus === "ONE_FACE" && tracker.count >= 2 && currentActiveStatus !== "ONE_FACE") {
          currentStatusRef.current = "ONE_FACE";
          setFaceStatus("ONE_FACE");
          logEvent("FACE_DETECTED", "Candidate face detected and centered");
        }
      } catch (err) {
        console.warn("Detection tick notice:", err.message);
      }
    }, 600);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [cameraActive, logEvent]);

  // Clean up all resources when component unmounts
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // Returns clean monitoring summary payload for evaluation submission
  const getMonitoringSummary = useCallback(() => {
    return {
      cameraEnabled: cameraActive || events.some((e) => e.type === "CAMERA_ENABLED"),
      facePresentPercentage,
      faceMissingCount,
      multipleFaceCount,
      events: events.slice(0, 100),
    };
  }, [cameraActive, facePresentPercentage, faceMissingCount, multipleFaceCount, events]);

  return {
    videoRef,
    cameraActive,
    permissionState,
    permissionError,
    faceStatus,
    faceCount,
    facePresentPercentage,
    faceMissingCount,
    multipleFaceCount,
    events,
    enableCamera,
    stopCamera,
    toggleCamera,
    getMonitoringSummary,
  };
}
