import { useEffect, useState } from "react";
import AdminAPI, { getAdminErrorMessage } from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import { FaSearch, FaEye, FaTrash, FaUserTie, FaExclamationTriangle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";

function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [interviewToDelete, setInterviewToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const reloadInterviews = async () => {
    try {
      const res = await AdminAPI.get("/admin/interviews");
      setInterviews(res.data.interviews || []);
    } catch (err) {
      if (!err?.isAuthRedirect) {
        toast.error(getAdminErrorMessage(err, "Failed to load interviews"));
      }
    }
  };

  useEffect(() => {
    let ignore = false;

    AdminAPI.get("/admin/interviews")
      .then((res) => {
        if (!ignore) {
          setInterviews(res.data.interviews || []);
        }
      })
      .catch((err) => {
        if (!ignore && !err?.isAuthRedirect) {
          toast.error(getAdminErrorMessage(err, "Failed to load interviews"));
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

  const confirmDelete = async () => {
    if (!interviewToDelete || deleting) return;
    try {
      setDeleting(true);
      await AdminAPI.delete(`/admin/interviews/${interviewToDelete._id}`);
      toast.success("Interview record deleted");
      setInterviewToDelete(null);
      reloadInterviews();
    } catch (err) {
      if (!err?.isAuthRedirect) {
        toast.error(getAdminErrorMessage(err, "Failed to delete interview"));
      }
    } finally {
      setDeleting(false);
    }
  };

  const filtered = interviews.filter((item) =>
    item.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    item.role?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <Toaster position="top-right" />
      <div className="users-header">
        <div>
          <h1>Interview Records</h1>
          <p style={{ color: "var(--text-muted)", marginTop: "4px", fontSize: "14px" }}>
            {interviews.length} completed mock interview {interviews.length === 1 ? "session" : "sessions"}
          </p>
        </div>

        <div className="search-box">
          <FaSearch />
          <input
            type="text"
            placeholder="Search candidate or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-lg)", padding: "20px" }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0", borderBottom: i < 4 ? "1px solid var(--border-subtle)" : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", width: "30%" }}>
                <Skeleton width="38px" height="38px" borderRadius="50%" />
                <div style={{ flex: 1 }}>
                  <Skeleton width="60%" height="16px" style={{ marginBottom: "6px" }} />
                  <Skeleton width="40%" height="12px" />
                </div>
              </div>
              <Skeleton width="110px" height="24px" borderRadius="var(--radius-full)" />
              <Skeleton width="60px" height="24px" borderRadius="var(--radius-full)" />
              <Skeleton width="90px" height="14px" />
              <Skeleton width="80px" height="32px" borderRadius="var(--radius-md)" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FaUserTie}
          title={search ? "No matching interview records" : "No interview records"}
          description={search ? `No interview session matches "${search}".` : "No candidate interviews have been completed yet."}
          actionLabel={search ? "Clear Filter" : undefined}
          onAction={search ? () => setSearch("") : undefined}
        />
      ) : (
        <div className="table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Role & Track</th>
                <th>Overall Score</th>
                <th>Completion Date</th>
                <th style={{ textAlign: "right", paddingRight: "24px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item._id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "50%",
                          background: "rgba(139, 92, 246, 0.15)",
                          border: "1px solid rgba(139, 92, 246, 0.3)",
                          color: "#c4b5fd",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: "700",
                          fontSize: "14px",
                          flexShrink: 0,
                        }}
                      >
                        {item.user?.name ? item.user.name.charAt(0).toUpperCase() : "C"}
                      </div>
                      <div>
                        <strong style={{ color: "var(--text-primary)", display: "block" }}>
                          {item.user?.name || "Unknown Candidate"}
                        </strong>
                        <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                          {item.user?.email || "No email"}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <Badge variant="purple" size="sm">
                      {item.role || "General"}
                    </Badge>
                  </td>
                  <td>
                    <Badge
                      variant={item.overallScore >= 75 ? "success" : item.overallScore >= 50 ? "warning" : "danger"}
                      dot
                      size="sm"
                    >
                      {item.overallScore ?? 0}%
                    </Badge>
                  </td>
                  <td>
                    <span style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : "N/A"}
                    </span>
                  </td>
                  <td style={{ textAlign: "right", paddingRight: "20px" }}>
                    <button
                      className="view-btn"
                      title="Inspect Session Details"
                      onClick={() => navigate(`/admin/interviews/${item._id}`)}
                      aria-label="View interview"
                    >
                      <FaEye />
                    </button>
                    <button
                      className="delete-btn"
                      title="Delete Record"
                      onClick={() => setInterviewToDelete(item)}
                      aria-label="Delete interview"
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
        isOpen={Boolean(interviewToDelete)}
        onClose={() => setInterviewToDelete(null)}
        title="Delete Interview Record"
      >
        {interviewToDelete && (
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
              Delete session record?
            </h4>
            <p
              style={{
                color: "var(--text-muted)",
                fontSize: "14px",
                lineHeight: "1.6",
                margin: "0 0 24px",
                textAlign: "center",
              }}
            >
              Are you sure you want to delete the interview session for{" "}
              <strong style={{ color: "var(--text-primary)" }}>{interviewToDelete.user?.name || "this user"}</strong> (
              {interviewToDelete.role})? All generated scores, transcript questions, and feedback will be removed permanently.
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
              <Button
                variant="secondary"
                size="md"
                onClick={() => setInterviewToDelete(null)}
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
                Delete Record
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}

export default Interviews;