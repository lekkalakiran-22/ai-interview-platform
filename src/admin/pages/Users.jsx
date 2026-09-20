import { useEffect, useState } from "react";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import {
  FaSearch,
  FaBan,
  FaCheck,
  FaTrash,
} from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";

function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [userToDelete, setUserToDelete] = useState(null);

  const reloadUsers = async () => {
    try {
      const res = await AdminAPI.get("/admin/users");
      setUsers(res.data.users || []);
    } catch (err) {
      console.error("Fetch Users Error:", err.message);
      toast.error("Failed to load user list");
    }
  };

  useEffect(() => {
    let ignore = false;

    AdminAPI.get("/admin/users")
      .then((res) => {
        if (!ignore) {
          setUsers(res.data.users || []);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Fetch Users Error:", err.message);
          toast.error("Failed to load user list");
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const blockUser = async (id) => {
    try {
      await AdminAPI.put(`/admin/users/${id}/block`);
      toast.success("User blocked successfully");
      reloadUsers();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to block user");
    }
  };

  const unblockUser = async (id) => {
    try {
      await AdminAPI.put(`/admin/users/${id}/unblock`);
      toast.success("User unblocked successfully");
      reloadUsers();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to unblock user");
    }
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;

    try {
      await AdminAPI.delete(`/admin/users/${userToDelete._id}`);
      toast.success("User deleted successfully");
      setUserToDelete(null);
      reloadUsers();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to delete user");
    }
  };

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Toaster position="top-right" />
      <AdminLayout>

      <div className="users-header">

        <h1>User Management</h1>

        <div className="search-box">

          <FaSearch />

          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

        </div>

      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}>
          <div style={{ display: "inline-block", width: "36px", height: "36px", border: "3px solid #334155", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: "16px" }}></div>
          <p>Loading users...</p>
        </div>
      ) : (
        <table className="users-table">

        <thead>

          <tr>

            <th>Name</th>

            <th>Email</th>

            <th>Status</th>

            <th>Actions</th>

          </tr>

        </thead>

        <tbody>

          {filteredUsers.map((user) => (

            <tr key={user._id}>

              <td>{user.name}</td>

              <td>{user.email}</td>

              <td>

                {user.isBlocked ? (
                  <span className="blocked">
                    Blocked
                  </span>
                ) : (
                  <span className="active">
                    Active
                  </span>
                )}

              </td>

              <td>

                {user.isBlocked ? (
                  <button
                    className="unblock-btn"
                    title="Unblock User"
                    onClick={() =>
                      unblockUser(user._id)
                    }
                  >
                    <FaCheck />
                  </button>
                ) : (
                  <button
                    className="block-btn"
                    title="Block User"
                    onClick={() =>
                      blockUser(user._id)
                    }
                  >
                    <FaBan />
                  </button>
                )}

                <button
                  className="delete-btn"
                  title="Delete User"
                  onClick={() => setUserToDelete(user)}
                >
                  <FaTrash />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      )}

      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "12px", padding: "28px", maxWidth: "420px", width: "90%", textAlign: "center" }}>
            <h3 style={{ color: "#f8fafc", margin: "0 0 12px 0", fontSize: "20px" }}>Confirm User Deletion</h3>
            <p style={{ color: "#94a3b8", margin: "0 0 24px 0", fontSize: "14px", lineHeight: "1.6" }}>
              Are you sure you want to permanently delete user <strong style={{ color: "#f8fafc" }}>{userToDelete.name}</strong> ({userToDelete.email})? This action cannot be undone.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "12px" }}>
              <button
                onClick={() => setUserToDelete(null)}
                style={{ padding: "10px 20px", background: "#334155", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600" }}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                style={{ padding: "10px 20px", background: "#ef4444", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600" }}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
    </>
  );
}

export default Users;