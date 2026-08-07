import { useEffect, useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [image, setImage] = useState(null);
const BASE_URL = "https://ai-interview-platform-backend-q91i.onrender.com";
  const navigate = useNavigate();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await API.get("/dashboard");
      setProfile(res.data);
      setName(res.data.user.name);
    } catch (err) {
      console.log(err);
    }
  };

  const saveProfile = async () => {
    try {
      const res = await API.put("/profile", {
        name,
      });

      setProfile({
        ...profile,
        user: res.data.user,
      });

      setEditing(false);

      localStorage.setItem("user", JSON.stringify(res.data.user));
    } catch (err) {
      console.log(err);
      alert("Failed to update profile.");
    }
  };
  const uploadImage = async () => {
  if (!image) {
    alert("Please select an image.");
    return;
  }

  try {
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
    alert("Profile picture updated successfully!");
  } catch (err) {
    console.log(err);
    alert("Image upload failed.");
  }
};

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  if (!profile) return <h2>Loading...</h2>;

  const { user, analytics } = profile;

  return (
    <div className="profile-page">
      <div className="profile-card">
       <div className="avatar">
  {user.profileImage ? (
    <img
      src={`${BASE_URL}/uploads/profile/${user.profileImage}`}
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
>
  Upload Photo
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
  );
}

export default Profile;