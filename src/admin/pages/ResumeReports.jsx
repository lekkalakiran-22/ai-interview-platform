import { useEffect, useState } from "react";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import { FaEye, FaTrash, FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
function ResumeReports() {

  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {

      const res = await AdminAPI.get("/admin/resumes");

      setReports(res.data.resumes);

    } catch (err) {

      console.log(err);

    }
  };

  const deleteReport = async (id) => {

    if (!window.confirm("Delete Resume Report?"))
      return;

    try {

      await AdminAPI.delete(`/admin/resumes/${id}`);

      fetchReports();

    } catch (err) {

      console.log(err);

    }

  };

  const filtered = reports.filter((item) =>
    item.user?.name
      ?.toLowerCase()
      .includes(search.toLowerCase())
  );

  return (

    <AdminLayout>

      <div className="users-header">

        <h1>Resume Reports</h1>

        <div className="search-box">

          <FaSearch />

          <input
            type="text"
            placeholder="Search User..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

        </div>

      </div>

      <table className="users-table">

        <thead>

          <tr>

            <th>User</th>

            <th>Detected Role</th>

            <th>ATS</th>

            <th>Date</th>

            <th>Actions</th>

          </tr>

        </thead>

        <tbody>

          {filtered.map((item) => (

            <tr key={item._id}>

              <td>{item.user?.name}</td>

              <td>{item.detectedRole}</td>

              <td>{item.atsScore}%</td>

              <td>
                {new Date(item.createdAt)
                  .toLocaleDateString()}
              </td>

              <td>

               <button
  className="view-btn"
  onClick={() =>
    navigate(`/admin/resumes/${item._id}`)
  }
>
  <FaEye />
</button>

                <button
                  className="delete-btn"
                  onClick={() =>
                    deleteReport(item._id)
                  }
                >
                  <FaTrash />
                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </AdminLayout>

  );
}

export default ResumeReports;