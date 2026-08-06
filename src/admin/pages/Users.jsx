import { useEffect, useState } from "react";
import API from "../../api/axios";
import AdminLayout from "../components/AdminLayout";
import {
  FaSearch,
  FaBan,
  FaCheck,
  FaTrash,
} from "react-icons/fa";

function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      const res = await API.get("/admin/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUsers(res.data.users);

    } catch (err) {
      console.log(err);
    }
  };

  const blockUser = async (id) => {
    try {

      const token = localStorage.getItem("adminToken");

      await API.put(
        `/admin/users/${id}/block`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchUsers();

    } catch (err) {
      console.log(err);
    }
  };

  const unblockUser = async (id) => {
    try {

      const token = localStorage.getItem("adminToken");

      await API.put(
        `/admin/users/${id}/unblock`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchUsers();

    } catch (err) {
      console.log(err);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    try {

      const token = localStorage.getItem("adminToken");

      await API.delete(
        `/admin/users/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchUsers();

    } catch (err) {
      console.log(err);
    }
  };

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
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
                    onClick={() =>
                      unblockUser(user._id)
                    }
                  >
                    <FaCheck />
                  </button>

                ) : (

                  <button
                    className="block-btn"
                    onClick={() =>
                      blockUser(user._id)
                    }
                  >
                    <FaBan />
                  </button>

                )}

                <button
                  className="delete-btn"
                  onClick={() =>
                    deleteUser(user._id)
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

export default Users;