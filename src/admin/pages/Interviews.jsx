import { useEffect, useState } from "react";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import { FaSearch, FaEye, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [interviewToDelete, setInterviewToDelete] = useState(null);
  const navigate = useNavigate();

  const reloadInterviews = async () => {
    try {
      const res = await AdminAPI.get("/admin/interviews");
      setInterviews(res.data.interviews || []);
    } catch (err) {
      console.error("Fetch Interviews Error:", err.message);
      toast.error("Failed to load interviews");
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
        if (!ignore) {
          console.error("Fetch Interviews Error:", err.message);
          toast.error("Failed to load interviews");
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
    if (!interviewToDelete) return;
    try {
      await AdminAPI.delete(`/admin/interviews/${interviewToDelete._id}`);
      toast.success("Interview record deleted");
      setInterviewToDelete(null);
      reloadInterviews();
    } catch (err) {
      console.error("Delete Interview Error:", err.message);
      toast.error(err.response?.data?.message || "Failed to delete interview");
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
          <h1>Interview Management</h1>
          <p style={{ color: "#94a3b8", marginTop: "4px", fontSize: "14px" }}>
            Total Interviews: {interviews.length}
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
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}>
          <div style={{ display: "inline-block", width: "36px", height: "36px", border: "3px solid #334155", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: "16px" }}></div>
          <p>Loading interviews...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8", background: "#1e293b", borderRadius: "12px" }}>
          <p>{search ? "No interviews match your search criteria." : "No interviews found."}</p>
        </div>
      ) : (
        <table className="users-table">
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Role</th>
              <th>Overall Score</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item._id}>
                <td>
                  <strong style={{ color: "#f8fafc" }}>{item.user?.name || "Unknown Candidate"}</strong>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>{item.user?.email || "No email"}</div>
                </td>
                <td>{item.role || "General"}</td>
                <td>
                  <span style={{
                    padding: "4px 10px",
                    borderRadius: "9999px",
                    fontWeight: "600",
                    fontSize: "13px",
                    background: (item.overallScore >= 75 ? "rgba(34, 197, 94, 0.15)" : item.overallScore >= 50 ? "rgba(245, 158, 11, 0.15)" : "rgba(239, 68, 68, 0.15)"),
                    color: (item.overallScore >= 75 ? "#4ade80" : item.overallScore >= 50 ? "#fbbf24" : "#f87171"),
                    border: `1px solid ${item.overallScore >= 75 ? "rgba(34, 197, 94, 0.3)" : item.overallScore >= 50 ? "rgba(245, 158, 11, 0.3)" : "rgba(239, 68, 68, 0.3)"}`
                  }}>
                    {item.overallScore ?? 0}%
                  </span>
                </td>
                <td>
                  {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A"}
                </td>
                <td>
                  <button
                    className="view-btn"
                    title="View Interview Details"
                    onClick={() => navigate(`/admin/interviews/${item._id}`)}
                  >
                    <FaEye />
                  </button>
                  <button
                    className="delete-btn"
                    title="Delete Interview Record"
                    onClick={() => setInterviewToDelete(item)}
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
      {interviewToDelete && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "12px", padding: "28px", maxWidth: "440px", width: "90%", textAlign: "center" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "rgba(239, 68, 68, 0.15)", color: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "20px" }}>
              <FaTrash />
            </div>
            <h3 style={{ margin: "0 0 8px", color: "#f8fafc" }}>Delete Interview Record</h3>
            <p style={{ color: "#94a3b8", fontSize: "14px", lineHeight: "1.5", margin: "0 0 24px" }}>
              Are you sure you want to delete the interview session for <strong>{interviewToDelete.user?.name || "this user"}</strong> ({interviewToDelete.role})? This cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
              <button
                onClick={() => setInterviewToDelete(null)}
                style={{ padding: "10px 20px", borderRadius: "8px", background: "#334155", color: "#f8fafc", border: "none", cursor: "pointer", fontWeight: "500" }}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                style={{ padding: "10px 20px", borderRadius: "8px", background: "#ef4444", color: "#fff", border: "none", cursor: "pointer", fontWeight: "500" }}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default Interviews;