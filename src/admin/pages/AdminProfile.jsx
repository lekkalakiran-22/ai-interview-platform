import { useEffect, useState } from "react";
import AdminAPI, { getAdminErrorMessage } from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import toast, { Toaster } from "react-hot-toast";
import { FaUser, FaEnvelope, FaLock, FaKey, FaShieldAlt, FaSave } from "react-icons/fa";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";

function AdminProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    let ignore = false;

    AdminAPI.get("/admin/profile")
      .then((res) => {
        if (!ignore && res.data?.admin) {
          setProfile({
            name: res.data.admin.name || "",
            email: res.data.admin.email || "",
          });
        }
      })
      .catch((err) => {
        if (!ignore && !err?.isAuthRedirect) {
          toast.error(
            getAdminErrorMessage(err, "Failed to load administrator profile.")
          );
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const updateProfile = async (e) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    try {
      await AdminAPI.put("/admin/profile", profile);
      toast.success("Profile details updated successfully");
      const currentAdmin = JSON.parse(localStorage.getItem("admin") || "{}");
      localStorage.setItem("admin", JSON.stringify({ ...currentAdmin, ...profile }));
    } catch (err) {
      if (!err?.isAuthRedirect) {
        toast.error(getAdminErrorMessage(err, "Failed to update profile"));
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (savingPassword) return;
    if (!passwords.currentPassword || !passwords.newPassword) {
      toast.error("Please fill in both password fields");
      return;
    }
    setSavingPassword(true);
    try {
      await AdminAPI.put("/admin/change-password", passwords);
      toast.success("Security credentials updated successfully");
      setPasswords({
        currentPassword: "",
        newPassword: "",
      });
    } catch (err) {
      if (!err?.isAuthRedirect) {
        toast.error(getAdminErrorMessage(err, "Failed to update password"));
      }
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <AdminLayout>
      <Toaster position="top-right" />
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}>
          <div>
            <h1 className="dashboard-title" style={{ marginBottom: "4px" }}>Administrator Profile & Security</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "14px", margin: 0 }}>
              Manage governance credentials, security keys, and admin account details.
            </p>
          </div>
          <Badge variant="purple" size="md">
            <FaShieldAlt style={{ fontSize: "11px" }} /> Root Privileges
          </Badge>
        </div>

        <div className="profile-container">
          <Card>
            <form onSubmit={updateProfile} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "14px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "var(--radius-md)", background: "rgba(139, 92, 246, 0.12)", color: "#c4b5fd", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>
                  <FaUser />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "16px", color: "var(--text-primary)", fontWeight: "600" }}>Account Details</h3>
                  <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)" }}>Update display identity and administrative email</p>
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)", marginBottom: "6px" }}>
                  Full Legal Name
                </label>
                <div style={{ position: "relative" }}>
                  <FaUser style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontSize: "13px" }} />
                  <input
                    type="text"
                    placeholder="Administrator Name"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    required
                    style={{
                      width: "100%",
                      padding: "12px 14px 12px 38px",
                      background: "var(--bg-base)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "var(--radius-md)",
                      color: "var(--text-primary)",
                      fontSize: "14px",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)", marginBottom: "6px" }}>
                  Administrative Email
                </label>
                <div style={{ position: "relative" }}>
                  <FaEnvelope style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontSize: "13px" }} />
                  <input
                    type="email"
                    placeholder="admin@platform.internal"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    required
                    style={{
                      width: "100%",
                      padding: "12px 14px 12px 38px",
                      background: "var(--bg-base)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "var(--radius-md)",
                      color: "var(--text-primary)",
                      fontSize: "14px",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={savingProfile}
                iconLeft={FaSave}
                style={{ marginTop: "8px" }}
              >
                Save Profile
              </Button>
            </form>
          </Card>

          <Card>
            <form onSubmit={changePassword} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "14px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "var(--radius-md)", background: "rgba(245, 158, 11, 0.12)", color: "#fbbf24", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>
                  <FaKey />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "16px", color: "var(--text-primary)", fontWeight: "600" }}>Authentication Key</h3>
                  <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)" }}>Rotate system security password</p>
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)", marginBottom: "6px" }}>
                  Current Security Password
                </label>
                <div style={{ position: "relative" }}>
                  <FaLock style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontSize: "13px" }} />
                  <input
                    type="password"
                    placeholder="Enter current password"
                    value={passwords.currentPassword}
                    onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                    required
                    style={{
                      width: "100%",
                      padding: "12px 14px 12px 38px",
                      background: "var(--bg-base)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "var(--radius-md)",
                      color: "var(--text-primary)",
                      fontSize: "14px",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)", marginBottom: "6px" }}>
                  New Security Password
                </label>
                <div style={{ position: "relative" }}>
                  <FaKey style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontSize: "13px" }} />
                  <input
                    type="password"
                    placeholder="Enter new strong password"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                    required
                    style={{
                      width: "100%",
                      padding: "12px 14px 12px 38px",
                      background: "var(--bg-base)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "var(--radius-md)",
                      color: "var(--text-primary)",
                      fontSize: "14px",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="secondary"
                size="md"
                loading={savingPassword}
                iconLeft={FaKey}
                style={{ marginTop: "8px" }}
              >
                Update Password
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminProfile;