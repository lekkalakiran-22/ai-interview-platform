const fs = require("fs");
const path = require("path");
const pdf = require("pdf-parse");
const mammoth = require("mammoth");
const Resume = require("../models/resume");
const { analyzeResumeText } = require("../services/aiService");
const {
  createUploadError,
  verifyFileMagicBytes,
  safeUnlinkInDir,
} = require("../utils/fileValidation");

const RESUMES_DIR = path.join(__dirname, "../uploads/resumes");

exports.analyzeResume = async (req, res, next) => {
  const uploadedFilePath = req.file?.path;
  let persisted = false;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Resume file is required (PDF, DOC, or DOCX)",
      });
    }

    if (!verifyFileMagicBytes(uploadedFilePath, req.file.filename)) {
      safeUnlinkInDir(RESUMES_DIR, uploadedFilePath);
      return res.status(400).json({
        success: false,
        message:
          "Invalid or corrupted resume file. Please upload a valid PDF, DOC, or DOCX document.",
      });
    }

    const ext = path.extname(req.file.filename).toLowerCase();
    let resumeText = "";

    try {
      if (ext === ".pdf") {
        const buffer = fs.readFileSync(uploadedFilePath);
        const data = await pdf(buffer);
        resumeText = data.text || "";
      } else {
        const result = await mammoth.extractRawText({
          path: uploadedFilePath,
        });
        resumeText = result.value || "";
      }
    } catch {
      throw createUploadError(
        "Could not extract text from the uploaded resume. Please verify the file is valid and not password-protected.",
        400
      );
    }

    if (!resumeText || resumeText.trim().length < 20) {
      safeUnlinkInDir(RESUMES_DIR, uploadedFilePath);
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

    persisted = true;

    return res.json({
      success: true,
      analysis: resume,
    });
  } catch (err) {
    if (!persisted && uploadedFilePath) {
      safeUnlinkInDir(RESUMES_DIR, uploadedFilePath);
    }
    return next(err);
  }
};