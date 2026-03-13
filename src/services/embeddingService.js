const axios = require("axios");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

async function generateEmbedding(text) {
  // Use gemini-embedding-001 as it's the current stable model
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${GEMINI_API_KEY}`;

  const response = await axios.post(url, {
    content: {
      parts: [{ text }],
    },
    // Crucial: This ensures it fits your Supabase vector(768) column
    outputDimensionality: 768,
  });
  return response.data.embedding.values;
}

module.exports = { generateEmbedding };
