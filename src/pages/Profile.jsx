import { useEffect, useState } from "react";
import API, { SERVER_URL } from "../api/axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import toast, { Toaster } from "react-hot-toast";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    API.get("/dashboard")
      .then((res) => {
        if (!ignore && res.data) {
          setProfile(res.data);
          setName(res.data.user?.name || "");
        }
      })
      .catch((err) => {
        console.error("Profile Load Error:", err.message);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const saveProfile = async () => {
    if (!name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    try {
      const res = await API.put("/profile", {
        name: name.trim(),
      });

      setProfile({
        ...profile,
        user: res.data.user,
      });

      setEditing(false);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      toast.success("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update profile.");
    }
  };

  const uploadImage = async () => {
    if (!image) {
      toast.error("Please select an image first.");
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("image", image);

      const res = await API.post("/profile/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setProfile({
        ...profile,
        user: {
          ...profile.user,
          profileImage: res.data.image,
        },
      });

      setImage(null);
      toast.success("Profile picture updated!");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  if (!profile) {
    return (
      <>
        <Navbar />
        <div style={{ textAlign: "center", padding: "100px 20px", color: "#94a3b8" }}>
          <div style={{ display: "inline-block", width: "36px", height: "36px", border: "3px solid #334155", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: "16px" }}></div>
          <p>Loading profile...</p>
        </div>
      </>
    );
  }

  const { user, analytics } = profile;

  return (
    <>
      <Navbar />
      <Toaster position="top-right" />
      <div className="profile-page">
        <div className="profile-card">
          <div className="avatar">
            {user.profileImage ? (
              <img
                src={`${SERVER_URL}/uploads/profile/${user.profileImage}`}
                alt="Profile"
              />
            ) : (
              user.name.charAt(0).toUpperCase()
            )}
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
          />

          <button
            className="upload-btn"
            onClick={uploadImage}
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "Upload Photo"}
          </button>
        {editing ? (
          <input
            className="profile-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        ) : (
          <h2>{user.name}</h2>
        )}

        <p>{user.email}</p>

        <p>
          Joined :{" "}
          {new Date(user.createdAt).toLocaleDateString()}
        </p>

        {editing ? (
          <button
            className="save-btn"
            onClick={saveProfile}
          >
            Save Profile
          </button>
        ) : (
          <button
            className="edit-btn"
            onClick={() => setEditing(true)}
          >
            Edit Profile
          </button>
        )}

        <div className="stats">
          <div className="box">
            <h3>{analytics.totalInterviews}</h3>
            <span>Interviews</span>
          </div>

          <div className="box">
            <h3>{analytics.averageScore}%</h3>
            <span>Average</span>
          </div>

          <div className="box">
            <h3>{analytics.bestScore}%</h3>
            <span>Best</span>
          </div>

          <div className="box">
            <h3>{analytics.latestScore}%</h3>
            <span>Latest</span>
          </div>
        </div>

        <button
          className="history-btn"
          onClick={() => navigate("/history")}
        >
          View History
        </button>

        <button
          className="dashboard-btn"
          onClick={() => navigate("/dashboard")}
        >
          Dashboard
        </button>

        <button
          className="logout-btn"
          onClick={logout}
        >
          Logout
        </button>
      </div>
    </div>
    </>
  );
}

export default Profile;