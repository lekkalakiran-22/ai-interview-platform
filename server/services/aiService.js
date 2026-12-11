const Groq = require("groq-sdk");
const {
  SYSTEM_PROMPTS,
  buildQuestionGenerationPrompt,
  buildInterviewEvaluationPrompt,
  buildResumeAnalysisPrompt,
  buildSingleAnswerEvaluationPrompt,
} = require("./groqPrompts");

function createAIError(message, statusCode = 502) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function handleGroqError(err, fallbackMessage) {
  console.error("Groq AI Service Error:", err.message);

  if (err.statusCode) {
    throw err;
  }

  const status = err.status;
  const msg = (err.message || "").toLowerCase();
  const code = err.code || err.cause?.code || "";

  if (status === 401 || msg.includes("api key") || msg.includes("not configured")) {
    throw createAIError(
      "AI service is currently unavailable due to server configuration.",
      503
    );
  }

  if (status === 429 || msg.includes("rate limit") || msg.includes("quota")) {
    throw createAIError(
      "AI service rate limit exceeded. Please wait a moment and try again.",
      429
    );
  }

  if (
    status === 408 ||
    status === 504 ||
    code === "ETIMEDOUT" ||
    code === "ECONNABORTED" ||
    msg.includes("timeout")
  ) {
    throw createAIError("AI service request timed out. Please try again.", 504);
  }

  if (
    code === "ENOTFOUND" ||
    code === "ECONNREFUSED" ||
    code === "ECONNRESET" ||
    msg.includes("connection") ||
    msg.includes("fetch failed") ||
    msg.includes("network")
  ) {
    throw createAIError(
      "Unable to reach the AI service due to a network error. Please try again.",
      503
    );
  }

  if (status >= 500) {
    throw createAIError(
      "AI service is temporarily unavailable. Please try again shortly.",
      503
    );
  }

  throw createAIError(
    fallbackMessage || err.message || "AI processing failed. Please try again.",
    502
  );
}

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw createAIError("AI service is not configured on the server.", 503);
  }
  return new Groq({ apiKey });
}

function getModel() {
  return process.env.GROQ_MODEL || "openai/gpt-oss-120b";
}

/**
 * Invokes Groq chat completion with strict JSON response_format enforcement
 * and returns the parsed JSON object.
 */
async function requestStrictJSON({
  systemPrompt,
  userPrompt,
  temperature = 0.3,
  maxTokens,
}) {
  const groq = getGroqClient();
  const model = getModel();

  const requestConfig = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature,
    response_format: { type: "json_object" },
  };

  if (typeof maxTokens === "number") {
    requestConfig.max_tokens = maxTokens;
  }

  const completion = await groq.chat.completions.create(requestConfig);
  const raw = completion.choices?.[0]?.message?.content;
  return extractAndParseJSON(raw);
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
  text = text.replace(/^```(?:json)?\s*/i, "");
  text = text.replace(/\s*```$/i, "");
  text = text.trim();

  try {
    return JSON.parse(text);
  } catch (err) {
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

function sanitizeQuestionList(parsed) {
  let rawList = [];
  if (Array.isArray(parsed)) {
    rawList = parsed;
  } else if (parsed && Array.isArray(parsed.questions)) {
    rawList = parsed.questions;
  } else if (parsed && typeof parsed === "object") {
    const arrayVal = Object.values(parsed).find((v) => Array.isArray(v));
    rawList = arrayVal || [];
  }

  return rawList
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
}

function clampScore(val, fallback) {
  const num = Number(val);
  if (Number.isNaN(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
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
  difficulty = ["Easy", "Medium", "Hard"].includes(difficulty) ? difficulty : "Medium";

  const questionCount = [5, 10, 15, 20].includes(Number(count))
    ? Number(count)
    : Math.max(5, Math.min(20, parseInt(count, 10) || 5));

  try {
    const parsed = await requestStrictJSON({
      systemPrompt: SYSTEM_PROMPTS.questionGeneration,
      userPrompt: buildQuestionGenerationPrompt({
        role,
        difficulty,
        requestedCount: questionCount,
      }),
      temperature: 0.6,
      maxTokens: 4096,
    });

    const seen = new Set();
    const collected = [];

    for (const item of sanitizeQuestionList(parsed)) {
      const key = item.question.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        collected.push(item);
      }
    }

    // If Groq returned fewer than requested, perform one targeted top-up request for remaining items
    if (collected.length > 0 && collected.length < questionCount) {
      const remaining = questionCount - collected.length;
      const topUpParsed = await requestStrictJSON({
        systemPrompt: SYSTEM_PROMPTS.questionGeneration,
        userPrompt: buildQuestionGenerationPrompt({
          role,
          difficulty,
          requestedCount: remaining,
          existingQuestions: collected,
        }),
        temperature: 0.6,
        maxTokens: 2048,
      });

      for (const item of sanitizeQuestionList(topUpParsed)) {
        if (collected.length >= questionCount) break;
        const key = item.question.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          collected.push(item);
        }
      }
    }

    const finalQuestions = collected
      .slice(0, questionCount)
      .map((q, idx) => ({ id: idx + 1, question: q.question }));

    if (finalQuestions.length !== questionCount) {
      throw createAIError(
        `AI returned ${finalQuestions.length} of ${questionCount} requested questions. Please try again.`,
        502
      );
    }

    return finalQuestions;
  } catch (err) {
    handleGroqError(err, "Failed to generate interview questions. Please try again.");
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

  try {
    const parsed = await requestStrictJSON({
      systemPrompt: SYSTEM_PROMPTS.interviewEvaluation,
      userPrompt: buildInterviewEvaluationPrompt({ role, difficulty, answers }),
      temperature: 0.3,
    });

    const overallScore = clampScore(parsed.overallScore, 70);
    const technicalScore = clampScore(parsed.technicalScore, overallScore);
    const communicationScore = clampScore(parsed.communicationScore, overallScore);

    const strengths =
      Array.isArray(parsed.strengths) && parsed.strengths.length > 0
        ? parsed.strengths.map(String)
        : ["Completed all interview questions", "Demonstrated foundational knowledge"];

    const weaknesses =
      Array.isArray(parsed.weaknesses) && parsed.weaknesses.length > 0
        ? parsed.weaknesses.map(String)
        : Array.isArray(parsed.improvements) && parsed.improvements.length > 0
        ? parsed.improvements.map(String)
        : ["Provide deeper explanations with concrete code examples"];

    const feedback =
      typeof parsed.feedback === "string" && parsed.feedback.trim()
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
    handleGroqError(err, "Failed to evaluate interview answers. Please try again.");
  }
}

/**
 * Analyzes resume text for ATS scoring and role match.
 */
async function analyzeResumeText(resumeText) {
  try {
    const result = await requestStrictJSON({
      systemPrompt: SYSTEM_PROMPTS.resumeAnalysis,
      userPrompt: buildResumeAnalysisPrompt(resumeText),
      temperature: 0.3,
    });

    return {
      detectedRole: result.detectedRole || "Software Developer",
      atsScore: clampScore(result.atsScore, 75),
      roleMatch: clampScore(result.roleMatch, 75),
      summary: result.summary || "Technical professional with software development experience.",
      technicalSkills: Array.isArray(result.technicalSkills) ? result.technicalSkills : [],
      missingSkills: Array.isArray(result.missingSkills) ? result.missingSkills : [],
      strengths: Array.isArray(result.strengths) ? result.strengths : [],
      weaknesses: Array.isArray(result.weaknesses) ? result.weaknesses : [],
      improvements: Array.isArray(result.improvements) ? result.improvements : [],
      recommendedProjects: Array.isArray(result.recommendedProjects) ? result.recommendedProjects : [],
      recommendedCertifications: Array.isArray(result.recommendedCertifications)
        ? result.recommendedCertifications
        : [],
      recommendedRoles: Array.isArray(result.recommendedRoles) ? result.recommendedRoles : [],
    };
  } catch (err) {
    handleGroqError(err, "Failed to analyze resume. Please try again.");
  }
}

/**
 * Validates and normalizes Groq's single-answer evaluation JSON strictly.
 */
function validateSingleAnswerResult(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw createAIError("AI returned an invalid evaluation payload. Please try again.", 502);
  }

  const rawScore = parsed.score;
  const numericScore =
    typeof rawScore === "number"
      ? rawScore
      : typeof rawScore === "string" && rawScore.trim() !== ""
      ? Number(rawScore)
      : NaN;

  if (!Number.isFinite(numericScore) || numericScore < 0 || numericScore > 10) {
    throw createAIError("AI returned an invalid score outside 0-10. Please try again.", 502);
  }

  const strengths = Array.isArray(parsed.strengths)
    ? parsed.strengths
        .filter((item) => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim())
    : [];

  const improvements = Array.isArray(parsed.improvements)
    ? parsed.improvements
        .filter((item) => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim())
    : [];

  const overallFeedback =
    typeof parsed.overallFeedback === "string" ? parsed.overallFeedback.trim() : "";

  if (strengths.length === 0 || improvements.length === 0 || overallFeedback.length < 5) {
    throw createAIError(
      "AI returned incomplete evaluation feedback fields. Please try again.",
      502
    );
  }

  return {
    score: Math.round(numericScore * 10) / 10,
    strengths,
    improvements,
    overallFeedback,
  };
}

/**
 * Evaluates a single interview practice answer with strict JSON output validation.
 */
async function evaluateSingleAnswer({
  question,
  answer,
  role = "Software Engineer",
  technology = "",
  difficulty = "Medium",
}) {
  const cleanQuestion = typeof question === "string" ? question.trim() : "";
  const cleanAnswer = typeof answer === "string" ? answer.trim() : "";
  const cleanRole = typeof role === "string" && role.trim() ? role.trim() : "Software Engineer";
  const cleanTech = typeof technology === "string" && technology.trim() ? technology.trim() : cleanRole;
  const cleanDiff = ["Easy", "Medium", "Hard"].includes(difficulty) ? difficulty : "Medium";

  if (!cleanQuestion || !cleanAnswer) {
    throw createAIError("Question and answer are required for evaluation.", 400);
  }

  try {
    const parsed = await requestStrictJSON({
      systemPrompt: SYSTEM_PROMPTS.singleAnswerEvaluation,
      userPrompt: buildSingleAnswerEvaluationPrompt({
        question: cleanQuestion,
        answer: cleanAnswer,
        role: cleanRole,
        technology: cleanTech,
        difficulty: cleanDiff,
      }),
      temperature: 0.2,
      maxTokens: 1024,
    });

    return validateSingleAnswerResult(parsed);
  } catch (err) {
    handleGroqError(err, "Failed to evaluate answer. Please try again.");
  }
}

module.exports = {
  generateQuestions,
  evaluateInterviewAnswers,
  evaluateSingleAnswer,
  validateSingleAnswerResult,
  analyzeResumeText,
};