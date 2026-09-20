const Groq = require("groq-sdk");

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured on the server");
  }
  return new Groq({ apiKey });
}

function getModel() {
  return process.env.GROQ_MODEL || "openai/gpt-oss-120b";
}

/**
 * Extracts and parses a JSON object or array from model output,
 * handling markdown code fences, conversational preambles, and postambles.
 */
function extractAndParseJSON(rawContent) {
  if (!rawContent || typeof rawContent !== "string") {
    throw new Error("Empty response received from AI model");
  }

  let text = rawContent.trim();

  // Strip markdown code fences if present
  text = text.replace(/^```(?:json)?\s*/i, "");
  text = text.replace(/\s*```$/i, "");
  text = text.trim();

  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch (err) {
    // If direct parse fails, attempt to locate outermost {} or []
    const firstBrace = text.indexOf("{");
    const firstBracket = text.indexOf("[");

    let startIndex = -1;
    let endIndex = -1;

    if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
      startIndex = firstBrace;
      endIndex = text.lastIndexOf("}");
    } else if (firstBracket !== -1) {
      startIndex = firstBracket;
      endIndex = text.lastIndexOf("]");
    }

    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
      const extracted = text.substring(startIndex, endIndex + 1);
      try {
        return JSON.parse(extracted);
      } catch (nestedErr) {
        throw new Error(`Failed to parse AI JSON response: ${nestedErr.message}`);
      }
    }

    throw new Error(`Invalid JSON format returned by AI: ${err.message}`);
  }
}

/**
 * Generates technical interview questions for a given role, difficulty, and count.
 */
async function generateQuestions(roleOrOpts, difficultyArg = "Medium", countArg = 5) {
  let role = roleOrOpts;
  let difficulty = difficultyArg;
  let count = countArg;

  if (typeof roleOrOpts === "object" && roleOrOpts !== null) {
    role = roleOrOpts.role;
    difficulty = roleOrOpts.difficulty || difficultyArg;
    count = roleOrOpts.count || roleOrOpts.questions || countArg;
  }
  role = typeof role === "string" ? role.trim() : "Software Engineer";

  const groq = getGroqClient();
  const model = getModel();
  const questionCount = Math.max(3, Math.min(30, parseInt(count, 10) || 5));

  const prompt = `You are a Principal Software Engineering Interviewer.
Generate exactly ${questionCount} distinct, high-quality interview questions for a "${role}" position at "${difficulty}" difficulty level.

Guidelines:
- Questions must be directly relevant to ${role} (core concepts, practical scenarios, system design, and best practices).
- Calibrate depth strictly for ${difficulty} difficulty (e.g. Easy = fundamental concepts & syntax, Medium = architecture, trade-offs & debugging, Hard = distributed systems, edge cases, deep internals).
- Do not repeat questions.
- Every question must be clear, professional, and unambiguous.

Return ONLY a JSON object with this EXACT structure:
{
  "questions": [
    {
      "id": 1,
      "question": "Clear and detailed technical question here"
    }
  ]
}`;

  try {
    const completion = await groq.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content: "You are a professional technical interviewer who only outputs valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.6,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices?.[0]?.message?.content;
    const parsed = extractAndParseJSON(raw);

    let rawList = [];
    if (Array.isArray(parsed)) {
      rawList = parsed;
    } else if (parsed && Array.isArray(parsed.questions)) {
      rawList = parsed.questions;
    } else if (parsed && typeof parsed === "object") {
      const arrayVal = Object.values(parsed).find((v) => Array.isArray(v));
      rawList = arrayVal || [];
    }

    const sanitized = rawList
      .map((item, idx) => {
        if (typeof item === "string") {
          return { id: idx + 1, question: item.trim() };
        }
        if (item && typeof item.question === "string") {
          return { id: item.id || idx + 1, question: item.question.trim() };
        }
        return null;
      })
      .filter((q) => q && q.question.length > 5);

    if (sanitized.length === 0) {
      throw new Error("AI did not produce valid questions. Please try again.");
    }

    return sanitized;
  } catch (err) {
    console.error("Groq generateQuestions Error:", err.message);
    if (err.status === 401 || (err.message && err.message.includes("API key"))) {
      throw new Error("Invalid Groq API credentials. Please check server configuration.");
    }
    if (err.status === 429) {
      throw new Error("Groq API rate limit exceeded. Please wait a moment and retry.");
    }
    throw err;
  }
}

/**
 * Evaluates candidate interview answers with a senior engineering evaluator persona.
 */
async function evaluateInterviewAnswers(roleOrOpts, difficultyArg = "Medium", answersArg = []) {
  let role = roleOrOpts;
  let difficulty = difficultyArg;
  let answers = answersArg;

  if (typeof roleOrOpts === "object" && roleOrOpts !== null) {
    role = roleOrOpts.role;
    difficulty = roleOrOpts.difficulty || difficultyArg;
    answers = roleOrOpts.answers || roleOrOpts.qaList || answersArg;
  }
  role = typeof role === "string" ? role.trim() : "Software Engineer";
  answers = Array.isArray(answers) ? answers : [];

  const groq = getGroqClient();
  const model = getModel();

  const formattedQA = answers
    .map((item, idx) => `Question ${idx + 1}: ${item.question || ""}\nAnswer: ${item.answer || "No answer provided"}`)
    .join("\n\n");

  const prompt = `You are a Senior Staff Software Engineer and Hiring Committee Evaluator.
Evaluate the following technical interview responses for a "${role}" role (Difficulty: ${difficulty}).

Candidate Q&A:
${formattedQA}

Evaluation Criteria:
1. Technical Correctness: Accuracy of facts, concepts, and approaches.
2. Completeness: Were all facets of the question addressed?
3. Communication: Clarity, structure, and ability to explain complex technical ideas.
4. Relevance: Relevance to modern industry best practices for ${role}.

Return ONLY a JSON object with this EXACT structure:
{
  "overallScore": 85,
  "technicalScore": 90,
  "communicationScore": 80,
  "strengths": ["Clear explanation of state management", "Good knowledge of async patterns"],
  "weaknesses": ["Could explain indexing and DB query optimization more thoroughly"],
  "feedback": "Comprehensive, constructive feedback summarizing strengths, improvement areas, and recommended next steps."
}`;

  try {
    const completion = await groq.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content: "You are an objective, expert technical interviewer who provides constructive evaluations strictly in JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices?.[0]?.message?.content;
    const parsed = extractAndParseJSON(raw);

    const clamp = (val, def) => {
      const num = Number(val);
      if (isNaN(num)) return def;
      return Math.max(0, Math.min(100, Math.round(num)));
    };

    const overallScore = clamp(parsed.overallScore, 70);
    const technicalScore = clamp(parsed.technicalScore, overallScore);
    const communicationScore = clamp(parsed.communicationScore, overallScore);

    const strengths = Array.isArray(parsed.strengths) && parsed.strengths.length > 0
      ? parsed.strengths.map(String)
      : ["Completed all interview questions", "Demonstrated foundational knowledge"];

    const weaknesses = Array.isArray(parsed.weaknesses) && parsed.weaknesses.length > 0
      ? parsed.weaknesses.map(String)
      : (Array.isArray(parsed.improvements) && parsed.improvements.length > 0 ? parsed.improvements.map(String) : ["Provide deeper explanations with concrete code examples"]);

    const feedback = typeof parsed.feedback === "string" && parsed.feedback.trim()
      ? parsed.feedback.trim()
      : `The candidate demonstrated acceptable technical understanding for the ${role} position. Further practice on deeper architectural edge cases is recommended.`;

    return {
      overallScore,
      technicalScore,
      communicationScore,
      strengths,
      weaknesses,
      improvements: weaknesses,
      feedback,
    };
  } catch (err) {
    console.error("Groq evaluateInterviewAnswers Error:", err.message);
    if (err.status === 401 || (err.message && err.message.includes("API key"))) {
      throw new Error("Invalid Groq API credentials. Please check server configuration.");
    }
    if (err.status === 429) {
      throw new Error("Groq API rate limit exceeded. Please wait a moment and retry.");
    }
    throw err;
  }
}

/**
 * Analyzes resume text for ATS scoring and role match.
 */
async function analyzeResumeText(resumeText) {
  const groq = getGroqClient();
  const model = getModel();

  const prompt = `You are an Expert ATS Resume Analyzer and Senior Technical Recruiter.
Analyze the following resume text.

Resume Content:
${resumeText.substring(0, 8000)}

Instructions:
1. Identify the primary job role suited for the candidate.
2. Calculate an ATS compatibility score (0-100) and role match score (0-100).
3. Identify technical skills, missing skills for the detected role, strengths, weaknesses, actionable improvements, recommended projects, recommended certifications, and alternative recommended job roles.

Return ONLY a JSON object with this EXACT structure:
{
  "detectedRole": "MERN Stack Developer",
  "atsScore": 82,
  "roleMatch": 85,
  "summary": "Professional summary of candidate profile...",
  "technicalSkills": ["React", "Node.js", "Express", "MongoDB"],
  "missingSkills": ["TypeScript", "Docker", "CI/CD"],
  "strengths": ["Strong frontend foundation", "Full-stack project experience"],
  "weaknesses": ["Lack of automated testing mentioned", "Metrics on impact are missing"],
  "improvements": ["Add quantifiable impact metrics to project descriptions", "Include unit test tools"],
  "recommendedProjects": ["Real-time collaborative workspace", "Microservices-based e-commerce platform"],
  "recommendedCertifications": ["AWS Certified Developer - Associate", "MongoDB Certified Developer"],
  "recommendedRoles": ["Frontend Developer", "Full Stack Developer", "Backend Developer"]
}`;

  try {
    const completion = await groq.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content: "You are an expert ATS resume analyzer who outputs strictly valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices?.[0]?.message?.content;
    const result = extractAndParseJSON(raw);

    const clamp = (val, def) => {
      const num = Number(val);
      if (isNaN(num)) return def;
      return Math.max(0, Math.min(100, Math.round(num)));
    };

    return {
      detectedRole: result.detectedRole || "Software Developer",
      atsScore: clamp(result.atsScore, 75),
      roleMatch: clamp(result.roleMatch, 75),
      summary: result.summary || "Technical professional with software development experience.",
      technicalSkills: Array.isArray(result.technicalSkills) ? result.technicalSkills : [],
      missingSkills: Array.isArray(result.missingSkills) ? result.missingSkills : [],
      strengths: Array.isArray(result.strengths) ? result.strengths : [],
      weaknesses: Array.isArray(result.weaknesses) ? result.weaknesses : [],
      improvements: Array.isArray(result.improvements) ? result.improvements : [],
      recommendedProjects: Array.isArray(result.recommendedProjects) ? result.recommendedProjects : [],
      recommendedCertifications: Array.isArray(result.recommendedCertifications) ? result.recommendedCertifications : [],
      recommendedRoles: Array.isArray(result.recommendedRoles) ? result.recommendedRoles : [],
    };
  } catch (err) {
    console.error("Groq analyzeResumeText Error:", err.message);
    if (err.status === 401 || (err.message && err.message.includes("API key"))) {
      throw new Error("Invalid Groq API credentials. Please check server configuration.");
    }
    if (err.status === 429) {
      throw new Error("Groq API rate limit exceeded. Please wait a moment and retry.");
    }
    throw err;
  }
}

module.exports = {
  generateQuestions,
  evaluateInterviewAnswers,
  analyzeResumeText,
};