import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";

function ResumeDetails() {

  const { id } = useParams();

  const [resume, setResume] = useState(null);

  useEffect(() => {
    fetchResume();
  }, []);

  const fetchResume = async () => {
    try {

      const res = await AdminAPI.get(
        `/admin/resumes/${id}`
      );

      setResume(res.data.resume);

    } catch (err) {
      console.log(err);
    }
  };

  if (!resume) {
    return (
      <AdminLayout>
        <h2>Loading...</h2>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>

      <div className="resume-details">

        <h1>Resume Analysis Report</h1>

        <div className="resume-card">

          <h2>User Information</h2>

          <p><strong>Name:</strong> {resume.user?.name}</p>

          <p><strong>Email:</strong> {resume.user?.email}</p>

          <p><strong>Detected Role:</strong> {resume.detectedRole}</p>

          <p><strong>ATS Score:</strong> {resume.atsScore}%</p>

        </div>

        <div className="resume-card">

          <h2>Summary</h2>

          <p>{resume.summary}</p>

        </div>

        <div className="resume-card">

          <h2>Technical Skills</h2>

          <ul>
            {resume.technicalSkills?.map((skill, index) => (
              <li key={index}>{skill}</li>
            ))}
          </ul>

        </div>

        <div className="resume-card">

          <h2>Missing Skills</h2>

          <ul>
            {resume.missingSkills?.map((skill, index) => (
              <li key={index}>{skill}</li>
            ))}
          </ul>

        </div>

        <div className="resume-card">

          <h2>Strengths</h2>

          <ul>
            {resume.strengths?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

        </div>

        <div className="resume-card">

          <h2>Weaknesses</h2>

          <ul>
            {resume.weaknesses?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

        </div>

        <div className="resume-card full-width">

          <h2>Improvements</h2>

          <ul>
            {resume.improvements?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

        </div>

        <div className="resume-card">

          <h2>Recommended Roles</h2>

          <ul>
            {resume.recommendedRoles?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

        </div>

        <div className="resume-cardresume-card full-width">

          <h2>Recommended Certifications</h2>

          <ul>
            {resume.recommendedCertifications?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

        </div>

        <div className="resume-card">

          <h2>Recommended Projects</h2>

          <ul>
            {resume.recommendedProjects?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

        </div>

      </div>

    </AdminLayout>
  );
}

export default ResumeDetails;