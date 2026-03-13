const axios = require("axios");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL;

async function generateAnswer(question, contextChunks) {
  const context = contextChunks.map((chunk) => chunk.text).join("\n\n");

  const prompt = `
You are a helpful assistant answering questions from a document.

Context:
${context}

Question:
${question}

Answer using only the context above.
`;

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
    {
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    },
  );

  return response.data.candidates[0].content.parts[0].text;
}

module.exports = {
  generateAnswer,
};
