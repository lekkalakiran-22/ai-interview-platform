const DIFFICULTY_GUIDELINES = {
  Easy: "Focus on core fundamentals, standard syntax, basic concepts, and entry-level practical usage.",
  Medium: "Focus on real-world engineering scenarios, debugging, trade-offs, performance, and API/architecture design.",
  Hard: "Focus on deep runtime internals, distributed systems, concurrency, scalability bottlenecks, and subtle edge cases.",
};

const SYSTEM_PROMPTS = {
  questionGeneration:
    "You are a professional technical interviewer who strictly outputs valid JSON with the exact requested number of questions.",
  interviewEvaluation:
    "You are an objective, expert technical interviewer who provides constructive evaluations strictly in JSON.",
  resumeAnalysis:
    "You are an expert ATS resume analyzer who outputs strictly valid JSON.",
  singleAnswerEvaluation:
    "You are a strict technical interview evaluator that outputs ONLY valid JSON matching the exact requested schema.",
};

function buildQuestionGenerationPrompt({
  role,
  difficulty = "Medium",
  requestedCount = 5,
  existingQuestions = [],
}) {
  const guideline =
    DIFFICULTY_GUIDELINES[difficulty] || DIFFICULTY_GUIDELINES.Medium;

  const avoidSection =
    existingQuestions.length > 0
      ? `\nDo NOT repeat or paraphrase any of these already generated questions:\n${existingQuestions
          .map((q, i) => `${i + 1}. ${q.question}`)
          .join("\n")}\n`
      : "";

  return `You are a Principal Software Engineering Interviewer.
Generate EXACTLY ${requestedCount} distinct, high-quality technical interview questions for a "${role}" position at "${difficulty}" difficulty level.

Guidelines:
- Questions must be directly relevant to ${role}.
- Difficulty calibration (${difficulty}): ${guideline}
- Keep each question concise, clear, and focused (1-3 sentences).
- You MUST return an array containing EXACTLY ${requestedCount} questions (id 1 through ${requestedCount}).
${avoidSection}
Return ONLY a valid JSON object with this EXACT structure (no markdown, no extra commentary):
{
  "questions": [
    {
      "id": 1,
      "question": "Clear and specific technical question here"
    }
  ]
}`;
}

function buildInterviewEvaluationPrompt({
  role,
  difficulty = "Medium",
  answers = [],
}) {
  const formattedQA = answers
    .map(
      (item, idx) =>
        `Question ${idx + 1}: ${item.question || ""}\nAnswer: ${
          item.answer || "No answer provided"
        }`
    )
    .join("\n\n");

  return `You are a Senior Staff Software Engineer and Hiring Committee Evaluator.
Evaluate the following technical interview responses for a "${role}" role (Difficulty: ${difficulty}).

Candidate Q&A:
${formattedQA}

Evaluation Criteria:
1. Technical Correctness: Accuracy of facts, concepts, and approaches.
2. Completeness: Were all facets of the question addressed?
3. Communication: Clarity, structure, and ability to explain complex technical ideas.
4. Relevance: Relevance to modern industry best practices for ${role}.

Return ONLY a valid JSON object with this EXACT structure (no markdown, no extra commentary):
{
  "overallScore": 85,
  "technicalScore": 90,
  "communicationScore": 80,
  "strengths": ["Clear explanation of state management", "Good knowledge of async patterns"],
  "weaknesses": ["Could explain indexing and DB query optimization more thoroughly"],
  "feedback": "Comprehensive, constructive feedback summarizing strengths, improvement areas, and recommended next steps."
}`;
}

function buildResumeAnalysisPrompt(resumeText) {
  return `You are an Expert ATS Resume Analyzer and Senior Technical Recruiter.
Analyze the following resume text.

Resume Content:
${String(resumeText || "").substring(0, 8000)}

Instructions:
1. Identify the primary job role suited for the candidate.
2. Calculate an ATS compatibility score (0-100) and role match score (0-100).
3. Identify technical skills, missing skills for the detected role, strengths, weaknesses, actionable improvements, recommended projects, recommended certifications, and alternative recommended job roles.

Return ONLY a valid JSON object with this EXACT structure (no markdown, no extra commentary):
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
}

function buildSingleAnswerEvaluationPrompt({
  question,
  answer,
  role,
  technology,
  difficulty,
}) {
  return `You are a Principal Software Engineer conducting a technical interview evaluation.
Evaluate the candidate's answer for the following question and interview context.

Context:
- Role: ${role}
- Technology Focus: ${technology}
- Difficulty Level: ${difficulty}

Question:
${question}

Candidate Answer:
${answer}

Strict Output Requirements:
Return ONLY a valid JSON object matching this exact schema (no markdown, no extra text):
{
  "score": 8,
  "strengths": ["Specific strength 1", "Specific strength 2"],
  "improvements": ["Specific actionable improvement 1", "Specific actionable improvement 2"],
  "overallFeedback": "Concise, constructive paragraph summarizing accuracy, depth, and how to elevate the answer."
}

Validation Rules:
- "score" MUST be a number from 0 to 10 (0 = completely incorrect/irrelevant, 10 = comprehensive senior-level answer).
- "strengths" MUST be a non-empty array of clear strings (at least 1 item).
- "improvements" MUST be a non-empty array of clear actionable strings (at least 1 item).
- "overallFeedback" MUST be a non-empty string.`;
}

module.exports = {
  DIFFICULTY_GUIDELINES,
  SYSTEM_PROMPTS,
  buildQuestionGenerationPrompt,
  buildInterviewEvaluationPrompt,
  buildResumeAnalysisPrompt,
  buildSingleAnswerEvaluationPrompt,
};
