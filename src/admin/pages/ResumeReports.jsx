import { useEffect, useState } from "react";
import AdminAPI, { getAdminErrorMessage } from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import { FaEye, FaTrash, FaSearch, FaFileAlt, FaExclamationTriangle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";

function ResumeReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [reportToDelete, setReportToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const reloadReports = async () => {
    try {
      const res = await AdminAPI.get("/admin/resumes");
      setReports(res.data.resumes || []);
    } catch (err) {
      if (!err?.isAuthRedirect) {
        toast.error(getAdminErrorMessage(err, "Failed to load resume reports"));
      }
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
        if (!ignore && !err?.isAuthRedirect) {
          toast.error(getAdminErrorMessage(err, "Failed to load resume reports"));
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
    if (!reportToDelete || deleting) return;
    try {
      setDeleting(true);
      await AdminAPI.delete(`/admin/resumes/${reportToDelete._id}`);
      toast.success("Resume report deleted");
      setReportToDelete(null);
      reloadReports();
    } catch (err) {
      if (!err?.isAuthRedirect) {
        toast.error(
          getAdminErrorMessage(err, "Failed to delete resume report")
        );
      }
    } finally {
      setDeleting(false);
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
          <h1>Resume Analysis Archive</h1>
          <p style={{ color: "var(--text-muted)", marginTop: "4px", fontSize: "14px" }}>
            {reports.length} parsed resume {reports.length === 1 ? "report" : "reports"}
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
              <Skeleton width="120px" height="24px" borderRadius="var(--radius-full)" />
              <Skeleton width="60px" height="24px" borderRadius="var(--radius-full)" />
              <Skeleton width="90px" height="14px" />
              <Skeleton width="80px" height="32px" borderRadius="var(--radius-md)" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FaFileAlt}
          title={search ? "No matching resume reports" : "No resume reports"}
          description={search ? `No parsed resume matches "${search}".` : "No candidate resumes have been submitted for ATS analysis yet."}
          actionLabel={search ? "Clear Filter" : undefined}
          onAction={search ? () => setSearch("") : undefined}
        />
      ) : (
        <div className="table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Detected Target Role</th>
                <th>ATS Match Score</th>
                <th>Analysis Date</th>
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
                          background: "rgba(16, 185, 129, 0.15)",
                          border: "1px solid rgba(16, 185, 129, 0.3)",
                          color: "#34d399",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: "700",
                          fontSize: "14px",
                          flexShrink: 0,
                        }}
                      >
                        {item.user?.name ? item.user.name.charAt(0).toUpperCase() : "R"}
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
                      {item.detectedRole || "Not specified"}
                    </Badge>
                  </td>
                  <td>
                    <Badge
                      variant={item.atsScore >= 75 ? "success" : item.atsScore >= 50 ? "warning" : "danger"}
                      dot
                      size="sm"
                    >
                      {item.atsScore ?? 0}%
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
                      title="Inspect Resume Report"
                      onClick={() => navigate(`/admin/resumes/${item._id}`)}
                      aria-label="View report"
                    >
                      <FaEye />
                    </button>
                    <button
                      className="delete-btn"
                      title="Delete Report"
                      onClick={() => setReportToDelete(item)}
                      aria-label="Delete report"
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
        isOpen={Boolean(reportToDelete)}
        onClose={() => setReportToDelete(null)}
        title="Delete Resume Report"
      >
        {reportToDelete && (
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
              Delete resume analysis?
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
              Are you sure you want to delete the resume report for{" "}
              <strong style={{ color: "var(--text-primary)" }}>{reportToDelete.user?.name || "this user"}</strong> (
              {reportToDelete.detectedRole})? This will remove all parsed skills, ATS score calibration, and recommendations.
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
              <Button
                variant="secondary"
                size="md"
                onClick={() => setReportToDelete(null)}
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
                Delete Report
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}

export default ResumeReports;