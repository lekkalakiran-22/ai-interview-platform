import { useEffect, useState } from "react";
import AdminAPI, { getAdminErrorMessage } from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import {
  FaSearch,
  FaBan,
  FaCheck,
  FaTrash,
  FaUserFriends,
  FaExclamationTriangle,
} from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";

function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const reloadUsers = async () => {
    try {
      const res = await AdminAPI.get("/admin/users");
      setUsers(res.data.users || []);
    } catch (err) {
      if (!err?.isAuthRedirect) {
        toast.error(getAdminErrorMessage(err, "Failed to load user list"));
      }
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
        if (!ignore && !err?.isAuthRedirect) {
          toast.error(getAdminErrorMessage(err, "Failed to load user list"));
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
      if (!err?.isAuthRedirect) {
        toast.error(getAdminErrorMessage(err, "Failed to block user"));
      }
    }
  };

  const unblockUser = async (id) => {
    try {
      await AdminAPI.put(`/admin/users/${id}/unblock`);
      toast.success("User unblocked successfully");
      reloadUsers();
    } catch (err) {
      if (!err?.isAuthRedirect) {
        toast.error(getAdminErrorMessage(err, "Failed to unblock user"));
      }
    }
  };

  const confirmDelete = async () => {
    if (!userToDelete || deleting) return;

    try {
      setDeleting(true);
      await AdminAPI.delete(`/admin/users/${userToDelete._id}`);
      toast.success("User deleted successfully");
      setUserToDelete(null);
      reloadUsers();
    } catch (err) {
      if (!err?.isAuthRedirect) {
        toast.error(getAdminErrorMessage(err, "Failed to delete user"));
      }
    } finally {
      setDeleting(false);
    }
  };

  const filteredUsers = users.filter((user) =>
    user.name?.toLowerCase().includes(search.toLowerCase()) ||
    user.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Toaster position="top-right" />
      <AdminLayout>
        <div className="users-header">
          <div>
            <h1>Candidate Directory</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "14px", margin: "4px 0 0 0" }}>
              {users.length} registered candidate {users.length === 1 ? "account" : "accounts"}
            </p>
          </div>

          <div className="search-box">
            <FaSearch />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-lg)", padding: "20px" }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0", borderBottom: i < 4 ? "1px solid var(--border-subtle)" : "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", width: "35%" }}>
                  <Skeleton width="38px" height="38px" borderRadius="50%" />
                  <div style={{ flex: 1 }}>
                    <Skeleton width="60%" height="16px" style={{ marginBottom: "6px" }} />
                    <Skeleton width="40%" height="12px" />
                  </div>
                </div>
                <Skeleton width="25%" height="14px" />
                <Skeleton width="80px" height="24px" borderRadius="var(--radius-full)" />
                <Skeleton width="90px" height="32px" borderRadius="var(--radius-md)" />
              </div>
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            icon={FaUserFriends}
            title={search ? "No matching candidates" : "No candidates found"}
            description={search ? `No candidate matches the query "${search}". Try another search term.` : "There are currently no candidate accounts registered on the platform."}
            actionLabel={search ? "Clear Search" : undefined}
            onAction={search ? () => setSearch("") : undefined}
          />
        ) : (
          <div className="table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right", paddingRight: "24px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div
                          style={{
                            width: "36px",
                            height: "36px",
                            borderRadius: "50%",
                            background: user.isBlocked
                              ? "rgba(239, 68, 68, 0.15)"
                              : "linear-gradient(135deg, rgba(139, 92, 246, 0.25) 0%, rgba(99, 102, 241, 0.25) 100%)",
                            border: `1px solid ${user.isBlocked ? "rgba(239, 68, 68, 0.3)" : "rgba(139, 92, 246, 0.3)"}`,
                            color: user.isBlocked ? "#f87171" : "#c4b5fd",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: "700",
                            fontSize: "14px",
                            flexShrink: 0,
                          }}
                        >
                          {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                        </div>
                        <div>
                          <strong style={{ color: "var(--text-primary)", display: "block" }}>
                            {user.name}
                          </strong>
                          <span style={{ fontSize: "12px", color: "var(--text-dim)" }}>
                            ID: {user._id?.slice(-6)}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span style={{ color: "var(--text-secondary)" }}>{user.email}</span>
                    </td>

                    <td>
                      <Badge variant={user.isBlocked ? "danger" : "success"} dot size="sm">
                        {user.isBlocked ? "Blocked" : "Active"}
                      </Badge>
                    </td>

                    <td style={{ textAlign: "right", paddingRight: "20px" }}>
                      {user.isBlocked ? (
                        <button
                          className="unblock-btn"
                          title="Unblock User Access"
                          onClick={() => unblockUser(user._id)}
                          aria-label="Unblock user"
                        >
                          <FaCheck />
                        </button>
                      ) : (
                        <button
                          className="block-btn"
                          title="Block User Access"
                          onClick={() => blockUser(user._id)}
                          aria-label="Block user"
                        >
                          <FaBan />
                        </button>
                      )}

                      <button
                        className="delete-btn"
                        title="Delete User Permanently"
                        onClick={() => setUserToDelete(user)}
                        aria-label="Delete user"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={Boolean(userToDelete)}
          onClose={() => setUserToDelete(null)}
          title="Confirm User Deletion"
        >
          {userToDelete && (
            <div>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "50%",
                  background: "rgba(239, 68, 68, 0.12)",
                  color: "#f87171",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                  fontSize: "20px",
                }}
              >
                <FaExclamationTriangle />
              </div>
              <h4 style={{ margin: "0 0 8px", color: "var(--text-primary)", textAlign: "center", fontSize: "16px" }}>
                Permanently delete {userToDelete.name}?
              </h4>
              <p
                style={{
                  color: "var(--text-muted)",
                  margin: "0 0 24px",
                  fontSize: "14px",
                  lineHeight: "1.6",
                  textAlign: "center",
                }}
              >
                Are you sure you want to permanently delete candidate account{" "}
                <strong style={{ color: "var(--text-primary)" }}>{userToDelete.email}</strong>?
                All associated interview history and resume scores will be permanently deleted. This action cannot be reversed.
              </p>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setUserToDelete(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  size="md"
                  loading={deleting}
                  onClick={confirmDelete}
                  iconLeft={FaTrash}
                >
                  Delete Account
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </AdminLayout>
    </>
  );
}

export default Users;