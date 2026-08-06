const fs = require("fs");
const pdf = require("pdf-parse");
const mammoth = require("mammoth");
const Groq = require("groq-sdk");
const Resume = require("../models/resume");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

exports.analyzeResume = async (req, res) => {
  try {

    if (!req.file) {
      return res.status(400).json({
        message: "Resume required",
      });
    }

    let resumeText = "";

    if (req.file.mimetype === "application/pdf") {

      const buffer = fs.readFileSync(
        req.file.path
      );

      const data = await pdf(buffer);

      resumeText = data.text;

    } else {

      const result =
        await mammoth.extractRawText({
          path: req.file.path,
        });

      resumeText = result.value;

    }
const prompt = `
You are an Expert ATS Resume Analyzer and Senior Technical Recruiter.

Your task is to analyze the uploaded resume.

STEP 1:
Identify the primary job role from the resume.

Possible roles include but are not limited to:

- MERN Stack Developer
- Full Stack Developer
- Frontend Developer
- Backend Developer
- React Developer
- Node.js Developer
- Java Developer
- Python Developer
- Data Analyst
- Data Scientist
- AI/ML Engineer
- DevOps Engineer
- Cloud Engineer
- Software Engineer

STEP 2:
Evaluate the resume ONLY for the detected role.

STEP 3:
Calculate an ATS Score out of 100.

STEP 4:
Identify:

• Technical Skills
• Missing Skills
• Strengths
• Weaknesses
• Improvements
• Recommended Projects
• Recommended Certifications
• Recommended Job Roles

IMPORTANT:

Return ONLY valid JSON.

Do NOT use markdown.

Do NOT use triple backticks.

Return exactly this format:

{
  "detectedRole":"",

  "atsScore":0,

  "roleMatch":0,

  "summary":"",

  "technicalSkills":[],

  "missingSkills":[],

  "strengths":[],

  "weaknesses":[],

  "improvements":[],

  "recommendedProjects":[],

  "recommendedCertifications":[],

  "recommendedRoles":[]
}

Resume Content:

${resumeText}
`;

    const completion =
      await groq.chat.completions.create({
        model:
          "llama-3.3-70b-versatile",

        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      });

    const response =
      completion.choices[0].message.content
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

    const result = JSON.parse(response);

   const resume = await Resume.create({

  user: req.user._id,

  resumeFile: req.file.filename,

  detectedRole: result.detectedRole,

  atsScore: result.atsScore,

  roleMatch: result.roleMatch,

  summary: result.summary,

  technicalSkills: result.technicalSkills,

  missingSkills: result.missingSkills,

  strengths: result.strengths,

  weaknesses: result.weaknesses,

  improvements: result.improvements,

  recommendedProjects: result.recommendedProjects,

  recommendedCertifications:
    result.recommendedCertifications,

  recommendedRoles:
    result.recommendedRoles,

});

    res.json({
      success: true,

      analysis: resume,
    });

  } catch (err) {

    console.error("Resume Analysis Error:");
console.error(err);

if (err.stack) {
  console.error(err.stack);
}

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};