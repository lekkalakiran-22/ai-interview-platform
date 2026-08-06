import { useEffect, useState } from "react";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";

function AdminProfile() {

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {

      const res = await AdminAPI.get("/admin/profile");

      setProfile({
        name: res.data.admin.name,
        email: res.data.admin.email,
      });

    } catch (err) {
      console.log(err);
    }
  };

  const updateProfile = async (e) => {

    e.preventDefault();

    try {

      await AdminAPI.put("/admin/profile", profile);

      alert("Profile Updated Successfully");

    } catch (err) {

      alert(err.response?.data?.message);

    }

  };

  const changePassword = async (e) => {

    e.preventDefault();

    try {

      await AdminAPI.put(
        "/admin/change-password",
        passwords
      );

      alert("Password Updated Successfully");

      setPasswords({
        currentPassword: "",
        newPassword: "",
      });

    } catch (err) {

      alert(err.response?.data?.message);

    }

  };

  return (

    <AdminLayout>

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

          <button>
            Save Changes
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

          <button>
            Update Password
          </button>

        </form>

      </div>

    </AdminLayout>

  );
}

export default AdminProfile;