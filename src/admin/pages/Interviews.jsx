import { useEffect, useState } from "react";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import { FaSearch, FaEye, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
function Interviews() {

  const [interviews, setInterviews] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {

      const res = await AdminAPI.get("/admin/interviews");

      setInterviews(res.data.interviews);

    } catch (err) {
      console.log(err);
    }
  };

  const deleteInterview = async (id) => {

    if (!window.confirm("Delete this interview?"))
      return;

    try {

      await AdminAPI.delete(`/admin/interviews/${id}`);

      fetchInterviews();

    } catch (err) {

      console.log(err);

    }
  };

  const filtered = interviews.filter((item) =>
    item.user?.name
      ?.toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <AdminLayout>

      <div className="users-header">

        <h1>Interview Management</h1>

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

            <th>Role</th>

            <th>Score</th>

            <th>Date</th>

            <th>Actions</th>

          </tr>

        </thead>

        <tbody>

          {filtered.map((item) => (

            <tr key={item._id}>

              <td>{item.user?.name}</td>

              <td>{item.role}</td>

              <td>{item.overallScore}</td>

              <td>
                {new Date(
                  item.createdAt
                ).toLocaleDateString()}
              </td>

              <td>

               <button
  className="view-btn"
  onClick={() =>
    navigate(`/admin/interviews/${item._id}`)
  }
>
  <FaEye />
</button>

                <button
                  className="delete-btn"
                  onClick={() =>
                    deleteInterview(item._id)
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

export default Interviews;