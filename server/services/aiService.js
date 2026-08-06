const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

async function generateQuestions(role, difficulty, count) {
  const prompt = `
You are an expert technical interviewer.

Generate ${count} ${difficulty} interview questions for a ${role} developer.

Return ONLY valid JSON in this format:

[
  {
    "id":1,
    "question":"..."
  }
]

Do not include markdown or explanations.
`;

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.7,
  });

  return JSON.parse(completion.choices[0].message.content);
}

module.exports = {
  generateQuestions,
};