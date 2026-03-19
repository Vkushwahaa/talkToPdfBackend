const axios = require("axios");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL;
async function rerankChunks(question, chunks, topK = 5) {
  const candidates = chunks.slice(0, 15);
  const formatted = candidates
    .map((c, i) => `[ID: ${i}] ${c.text}`)
    .join("\n\n");

  const prompt = `
    Question: ${question}
    Compare the question against these chunks. 
    Return a JSON object containing an array of IDs of the chunks that contain the answer, ordered by relevance.
    Format: {"rankedIds": [number, number]}
    
    Chunks:
    ${formatted}
  `;

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { response_mime_type: "application/json" },
    },
  );

  try {
    const { rankedIds } = JSON.parse(
      response.data.candidates[0].content.parts[0].text,
    );
    // Map back to original chunk objects
    return rankedIds
      .map((id) => candidates[id])
      .filter(Boolean)
      .slice(0, topK);
  } catch (e) {
    return candidates.slice(0, topK); // Fallback to vector order
  }
}

module.exports = {
  rerankChunks,
};
