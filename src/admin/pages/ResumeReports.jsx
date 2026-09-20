import { useEffect, useState } from "react";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import { FaEye, FaTrash, FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

function ResumeReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [reportToDelete, setReportToDelete] = useState(null);
  const navigate = useNavigate();

  const reloadReports = async () => {
    try {
      const res = await AdminAPI.get("/admin/resumes");
      setReports(res.data.resumes || []);
    } catch (err) {
      console.error("Fetch Resumes Error:", err.message);
      toast.error("Failed to load resume reports");
    }
  };

  useEffect(() => {
    let ignore = false;

    AdminAPI.get("/admin/resumes")
      .then((res) => {
        if (!ignore) {
          setReports(res.data.resumes || []);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Fetch Resumes Error:", err.message);
          toast.error("Failed to load resume reports");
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
    if (!reportToDelete) return;
    try {
      await AdminAPI.delete(`/admin/resumes/${reportToDelete._id}`);
      toast.success("Resume report deleted");
      setReportToDelete(null);
      reloadReports();
    } catch (err) {
      console.error("Delete Resume Error:", err.message);
      toast.error(err.response?.data?.message || "Failed to delete resume report");
    }
  };

  const filtered = reports.filter((item) =>
    item.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    item.detectedRole?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <Toaster position="top-right" />
      <div className="users-header">
        <div>
          <h1>Resume Reports</h1>
          <p style={{ color: "#94a3b8", marginTop: "4px", fontSize: "14px" }}>
            Total Reports: {reports.length}
          </p>
        </div>

        <div className="search-box">
          <FaSearch />
          <input
            type="text"
            placeholder="Search user or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}>
          <div style={{ display: "inline-block", width: "36px", height: "36px", border: "3px solid #334155", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: "16px" }}></div>
          <p>Loading resume reports...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8", background: "#1e293b", borderRadius: "12px" }}>
          <p>{search ? "No resume reports match your search." : "No resume reports found."}</p>
        </div>
      ) : (
        <table className="users-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Detected Role</th>
              <th>ATS Score</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item._id}>
                <td>
                  <strong style={{ color: "#f8fafc" }}>{item.user?.name || "Unknown"}</strong>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>{item.user?.email || "No email"}</div>
                </td>
                <td>{item.detectedRole || "Not specified"}</td>
                <td>
                  <span style={{
                    padding: "4px 10px",
                    borderRadius: "9999px",
                    fontWeight: "600",
                    fontSize: "13px",
                    background: (item.atsScore >= 75 ? "rgba(34, 197, 94, 0.15)" : item.atsScore >= 50 ? "rgba(245, 158, 11, 0.15)" : "rgba(239, 68, 68, 0.15)"),
                    color: (item.atsScore >= 75 ? "#4ade80" : item.atsScore >= 50 ? "#fbbf24" : "#f87171"),
                    border: `1px solid ${item.atsScore >= 75 ? "rgba(34, 197, 94, 0.3)" : item.atsScore >= 50 ? "rgba(245, 158, 11, 0.3)" : "rgba(239, 68, 68, 0.3)"}`
                  }}>
                    {item.atsScore ?? 0}%
                  </span>
                </td>
                <td>
                  {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A"}
                </td>
                <td>
                  <button
                    className="view-btn"
                    title="View Resume Report"
                    onClick={() => navigate(`/admin/resumes/${item._id}`)}
                  >
                    <FaEye />
                  </button>
                  <button
                    className="delete-btn"
                    title="Delete Resume Report"
                    onClick={() => setReportToDelete(item)}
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
      {reportToDelete && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "12px", padding: "28px", maxWidth: "440px", width: "90%", textAlign: "center" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "rgba(239, 68, 68, 0.15)", color: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "20px" }}>
              <FaTrash />
            </div>
            <h3 style={{ margin: "0 0 8px", color: "#f8fafc" }}>Delete Resume Report</h3>
            <p style={{ color: "#94a3b8", fontSize: "14px", lineHeight: "1.5", margin: "0 0 24px" }}>
              Are you sure you want to delete the report for <strong>{reportToDelete.user?.name || "this user"}</strong> ({reportToDelete.detectedRole})?
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
              <button
                onClick={() => setReportToDelete(null)}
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

export default ResumeReports;