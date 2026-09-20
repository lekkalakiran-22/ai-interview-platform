import { useEffect, useState } from "react";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import toast, { Toaster } from "react-hot-toast";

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
        if (!ignore) {
          console.error("Admin Profile Fetch Error:", err.message);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const updateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await AdminAPI.put("/admin/profile", profile);
      toast.success("Profile updated successfully");
      const currentAdmin = JSON.parse(localStorage.getItem("admin") || "{}");
      localStorage.setItem("admin", JSON.stringify({ ...currentAdmin, ...profile }));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword || !passwords.newPassword) {
      toast.error("Please fill in both password fields");
      return;
    }
    setSavingPassword(true);
    try {
      await AdminAPI.put("/admin/change-password", passwords);
      toast.success("Password updated successfully");
      setPasswords({
        currentPassword: "",
        newPassword: "",
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update password");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <AdminLayout>
      <Toaster position="top-right" />
      <h1 className="dashboard-title">
        Admin Profile
      </h1>

      <div className="profile-container">

        <form
          className="profile-card"
          onSubmit={updateProfile}
        >

          <h2>Profile Information</h2>

          <input
            type="text"
            placeholder="Name"
            value={profile.name}
            onChange={(e) =>
              setProfile({
                ...profile,
                name: e.target.value,
              })
            }
          />

          <input
            type="email"
            placeholder="Email"
            value={profile.email}
            onChange={(e) =>
              setProfile({
                ...profile,
                email: e.target.value,
              })
            }
          />

          <button disabled={savingProfile}>
            {savingProfile ? "Saving..." : "Save Changes"}
          </button>

        </form>

        <form
          className="profile-card"
          onSubmit={changePassword}
        >

          <h2>Change Password</h2>

          <input
            type="password"
            placeholder="Current Password"
            value={passwords.currentPassword}
            onChange={(e) =>
              setPasswords({
                ...passwords,
                currentPassword: e.target.value,
              })
            }
          />

          <input
            type="password"
            placeholder="New Password"
            value={passwords.newPassword}
            onChange={(e) =>
              setPasswords({
                ...passwords,
                newPassword: e.target.value,
              })
            }
          />

          <button disabled={savingPassword}>
            {savingPassword ? "Updating..." : "Update Password"}
          </button>

        </form>

      </div>

    </AdminLayout>

  );
}

export default AdminProfile;