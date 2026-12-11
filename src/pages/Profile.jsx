import { useEffect, useState, useRef, useCallback } from "react";
import API, { SERVER_URL, getApiErrorMessage } from "../api/axios";
import { useAuth } from "../context/useAuth";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import toast, { Toaster } from "react-hot-toast";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Skeleton from "../components/ui/Skeleton";
import {
  FaCamera,
  FaEdit,
  FaCheck,
  FaTimes,
  FaCalendarAlt,
  FaEnvelope,
  FaArrowLeft,
  FaHistory,
  FaSignOutAlt,
  FaClipboardList,
  FaChartLine,
  FaTrophy,
  FaBolt,
} from "react-icons/fa";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef();
  const navigate = useNavigate();
  const { updateUser, logout: authLogout } = useAuth();

  const fetchProfileData = useCallback(() => {
    let ignore = false;

    API.get("/dashboard")
      .then((res) => {
        if (!ignore && res.data) {
          setLoadError("");
          setProfile(res.data);
          setName(res.data.user?.name || "");
          if (res.data.user) {
            updateUser(res.data.user);
          }
        }
      })
      .catch((err) => {
        if (!ignore) {
          setLoadError(
            getApiErrorMessage(err, "Unable to load profile data.")
          );
        }
      });

    return () => {
      ignore = true;
    };
  }, [updateUser]);

  const handleRetryProfile = () => {
    setLoadError("");
    fetchProfileData();
  };

  useEffect(() => {
    return fetchProfileData();
  }, [fetchProfileData]);

  const saveProfile = async () => {
    if (saving) return;

    if (!name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    try {
      setSaving(true);
      const res = await API.put("/profile", {
        name: name.trim(),
      });

      const updatedUser = res.data.user;

      setProfile((prev) => ({
        ...prev,
        user: updatedUser,
      }));

      setEditing(false);
      updateUser(updatedUser);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to update profile."));
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async () => {
    if (uploading) return;

    if (!image) {
      toast.error("Please select an image first.");
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("image", image);

      const res = await API.post(
        "/profile/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          skipWakeupNotice: true,
        }
      );

      const updatedUser = res.data.user || {
        ...profile.user,
        profileImage: res.data.image,
      };

      setProfile((prev) => ({
        ...prev,
        user: updatedUser,
      }));

      updateUser(updatedUser);

      setImage(null);
      toast.success("Profile picture updated!");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Image upload failed."));
    } finally {
      setUploading(false);
    }
  };

  const logout = () => {
    authLogout();
    navigate("/", { replace: true });
  };

  if (loadError && !profile) {
    return (
      <>
        <Navbar />
        <Toaster position="top-right" />
        <div className="profile-container-modern">
          <div className="profile-card-modern" style={{ textAlign: "center", padding: "48px 24px" }}>
            <p style={{ color: "var(--danger)", marginBottom: "16px", fontSize: "15px" }}>
              {loadError}
            </p>
            <Button variant="primary" onClick={handleRetryProfile}>
              Retry
            </Button>
          </div>
        </div>
      </>
    );
  }

  if (!profile) {
    return (
      <>
        <Navbar />
        <div className="profile-container-modern">
          <Skeleton height="380px" borderRadius="var(--radius-2xl)" />
        </div>
      </>
    );
  }

  const { user, analytics = {} } = profile;

  return (
    <>
      <Navbar />
      <Toaster position="top-right" />

      <main className="profile-container-modern animate-fade-in">
        <div className="profile-card-modern">
          {/* Header Banner & Avatar Area */}
          <div style={{ display: "flex", alignItems: "center", gap: "28px", flexWrap: "wrap", marginBottom: "32px" }}>
            <div style={{ position: "relative" }}>
              {user.profileImage ? (
                <img
                  src={`${SERVER_URL}/uploads/profile/${user.profileImage}`}
                  alt="Profile"
                  style={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "3px solid var(--primary)",
                    boxShadow: "0 0 25px rgba(99, 102, 241, 0.4)",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                    color: "#ffffff",
                    fontSize: "36px",
                    fontWeight: "700",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "3px solid rgba(255, 255, 255, 0.15)",
                    boxShadow: "0 0 25px rgba(99, 102, 241, 0.4)",
                  }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}

              {/* Hidden file input */}
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => setImage(e.target.files[0])}
              />

              {/* Camera Trigger */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Change Avatar"
                style={{
                  position: "absolute",
                  bottom: "2px",
                  right: "2px",
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  background: "var(--primary)",
                  border: "2px solid #0f172a",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  fontSize: "13px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
                }}
              >
                <FaCamera />
              </button>
            </div>

            {/* User Meta Information */}
            <div style={{ flex: 1, minWidth: "220px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px", flexWrap: "wrap" }}>
                {editing ? (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={saving}
                      className="ui-input"
                      style={{ padding: "6px 12px", fontSize: "16px", fontWeight: "600", width: "240px" }}
                      autoFocus
                    />
                    <Button variant="success" size="sm" icon={FaCheck} loading={saving} onClick={saveProfile}>
                      Save
                    </Button>
                    <Button variant="ghost" size="sm" icon={FaTimes} disabled={saving} onClick={() => { setEditing(false); setName(user.name); }}>
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <h1 style={{ fontSize: "24px", fontWeight: "700", color: "#f8fafc", margin: 0 }}>
                      {user.name}
                    </h1>
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "14px", padding: "4px" }}
                      title="Edit Name"
                    >
                      <FaEdit />
                    </button>
                  </div>
                )}
                <Badge variant="primary" size="sm">Candidate Account</Badge>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "16px", color: "var(--text-muted)", fontSize: "13px", flexWrap: "wrap" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <FaEnvelope style={{ color: "var(--text-dim)" }} />
                  {user.email}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <FaCalendarAlt style={{ color: "var(--text-dim)" }} />
                  Member since {new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                </span>
              </div>

              {/* Pending Upload Prompt */}
              {image && (
                <div style={{ marginTop: "12px", display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                    Selected: <strong>{image.name}</strong>
                  </span>
                  <Button variant="primary" size="sm" loading={uploading} onClick={uploadImage}>
                    Upload Photo
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setImage(null)}>
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Performance KPI Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "14px", marginBottom: "32px" }}>
            <div style={{ background: "rgba(15, 23, 42, 0.6)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-lg)", padding: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#60a5fa", marginBottom: "6px" }}>
                <FaClipboardList />
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Total Sessions</span>
              </div>
              <div style={{ fontSize: "24px", fontWeight: "700", color: "#f8fafc" }}>
                {analytics.totalInterviews || 0}
              </div>
            </div>

            <div style={{ background: "rgba(15, 23, 42, 0.6)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-lg)", padding: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#34d399", marginBottom: "6px" }}>
                <FaChartLine />
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Average Score</span>
              </div>
              <div style={{ fontSize: "24px", fontWeight: "700", color: "#f8fafc" }}>
                {analytics.averageScore || 0}%
              </div>
            </div>

            <div style={{ background: "rgba(15, 23, 42, 0.6)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-lg)", padding: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#fbbf24", marginBottom: "6px" }}>
                <FaTrophy />
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Best Score</span>
              </div>
              <div style={{ fontSize: "24px", fontWeight: "700", color: "#f8fafc" }}>
                {analytics.bestScore || 0}%
              </div>
            </div>

            <div style={{ background: "rgba(15, 23, 42, 0.6)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-lg)", padding: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#a78bfa", marginBottom: "6px" }}>
                <FaBolt />
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Latest Score</span>
              </div>
              <div style={{ fontSize: "24px", fontWeight: "700", color: "#f8fafc" }}>
                {analytics.latestScore || 0}%
              </div>
            </div>
          </div>

          {/* Navigation and Sign Out Actions */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", paddingTop: "24px", borderTop: "1px solid var(--border-subtle)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <Button
                variant="secondary"
                size="md"
                icon={FaArrowLeft}
                onClick={() => navigate("/dashboard")}
              >
                Dashboard
              </Button>

              <Button
                variant="outline"
                size="md"
                icon={FaHistory}
                onClick={() => navigate("/history")}
              >
                View History
              </Button>
            </div>

            <Button
              variant="danger"
              size="md"
              icon={FaSignOutAlt}
              onClick={logout}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}

export default Profile;