const fs = require("fs");
const pdf = require("pdf-parse");
const mammoth = require("mammoth");
const Resume = require("../models/resume");
const { analyzeResumeText } = require("../services/aiService");

exports.analyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Resume file is required (PDF, DOC, or DOCX)",
      });
    }

    let resumeText = "";

    if (req.file.mimetype === "application/pdf") {
      const buffer = fs.readFileSync(req.file.path);
      const data = await pdf(buffer);
      resumeText = data.text;
    } else {
      const result = await mammoth.extractRawText({
        path: req.file.path,
      });
      resumeText = result.value;
    }

    if (!resumeText || resumeText.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: "Could not extract readable text from the uploaded resume",
      });
    }

    const result = await analyzeResumeText(resumeText);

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
      recommendedCertifications: result.recommendedCertifications,
      recommendedRoles: result.recommendedRoles,
    });

    res.json({
      success: true,
      analysis: resume,
    });
  } catch (err) {
    console.error("Resume Analysis Error:", err.message);

    res.status(500).json({
      success: false,
      message: err.message || "Failed to analyze resume",
    });
  }
};