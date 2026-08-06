import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";

function InterviewDetails() {

  const { id } = useParams();

  const [interview, setInterview] = useState(null);

  useEffect(() => {
    fetchInterview();
  }, []);

  const fetchInterview = async () => {
    try {

      const res = await AdminAPI.get(
        `/admin/interviews/${id}`
      );

      setInterview(res.data.interview);

    } catch (err) {
      console.log(err);
    }
  };

  if (!interview)
    return (
      <AdminLayout>
        <h2>Loading...</h2>
      </AdminLayout>
    );

  return (
    <AdminLayout>

      <div className="details-card">

        <h1>Interview Details</h1>

        <div className="detail-row">
          <strong>User :</strong>
          <span>{interview.user?.name}</span>
        </div>

        <div className="detail-row">
          <strong>Email :</strong>
          <span>{interview.user?.email}</span>
        </div>

        <div className="detail-row">
          <strong>Role :</strong>
          <span>{interview.role}</span>
        </div>

        <div className="detail-row">
          <strong>Difficulty :</strong>
          <span>{interview.difficulty}</span>
        </div>

        <div className="detail-row">
          <strong>Score :</strong>
          <span>{interview.overallScore}</span>
        </div>

        <div className="detail-row">
          <strong>Date :</strong>
          <span>
            {new Date(
              interview.createdAt
            ).toLocaleString()}
          </span>
        </div>

      </div>

    </AdminLayout>
  );
}

export default InterviewDetails;