const axios = require("axios");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL;

async function generateAnswer(question, contextChunks) {
  const context = contextChunks
    .map((c, i) => `[${i + 1}] ${c.text}`)
    .join("\n\n");

  const prompt = `
You are an extractive question-answering system.

Task:
Return only the information explicitly supported by the context.

Strict rules:
- Use ONLY the provided context.
- Do NOT use external knowledge.
- Do NOT infer.
- If the answer is not explicitly present, return exactly: Not found in document
- Keep the answer short and direct.
- "items" should be an array of specific strings found in the text.

Question:
${question}

Context:
${context}

Return valid JSON only in this format:
{
  "answer": "A short summary string",
  "items": ["Exact quote 1", "Exact quote 2"]
}

`;

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        response_mime_type: "application/json",
      },
    },
  );
  const result = JSON.parse(response.data.candidates[0].content.parts[0].text);

  // Return the raw object so the controller can process citations
  const items = Array.isArray(result.items) ? result.items : [];
  const formattedAnswer =
    items.length > 0
      ? items.map((i) => `- ${i}`).join("\n")
      : result.answer || "Not found in document";

  return {
    answer: formattedAnswer,
    items: items, // Return quotes to the controller for citation mapping
  };
}

// async function generateAnswer(question, contextChunks) {
//   const context = contextChunks
//     .map((chunk, i) => `[${i + 1}] ${chunk.text}`)
//     .join("\n\n");

//   const prompt = `
// You are an extractive question-answering system.

// Task:
// Return only the information explicitly supported by the context.

// Strict rules:
// - Use ONLY the provided context.
// - Do NOT use external knowledge.
// - Do NOT infer.
// - If the answer is not explicitly present, return exactly: Not found in document
// - Keep the answer short and direct.
// - "items" should be an array of specific strings found in the text.

// Question:
// ${question}

// Context:
// ${context}

// Return valid JSON only in this format:
// {
//   "answer": "A short summary string",
//   "items": ["Exact quote 1", "Exact quote 2"]
// }

// `;

//   const response = await axios.post(
//     `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
//     {
//       contents: [{ parts: [{ text: prompt }] }],
//       generationConfig: {
//         response_mime_type: "application/json",
//       },
//     },
//   );

//   const text = response.data.candidates[0].content.parts[0].text;

//   const jsonText = text.match(/\{[\s\S]*\}/)?.[0];
//   if (!jsonText) return "Not found in document";

//   try {
//     const parsed = JSON.parse(jsonText);
//     const items = Array.isArray(parsed.items) ? parsed.items : [];

//     if (items.length) {
//       return [...new Set(items.map((s) => s.trim()).filter(Boolean))]
//         .map((s) => `- ${s}`)
//         .join("\n");
//     }

//     return parsed.answer || "Not found in document";
//   } catch {
//     return "Not found in document";
//   }
// }

module.exports = { generateAnswer };
