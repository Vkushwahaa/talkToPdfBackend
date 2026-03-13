const { generateEmbedding } = require("../services/embeddingService");
const { searchSimilarChunks } = require("../services/retrievalService");
const { generateAnswer } = require("../services/llmService");

async function askQuestion(req, res) {
  try {
    const { question, documentId } = req.body;

    if (!question || !documentId) {
      return res.status(400).json({
        error: "question and documentId required",
      });
    }

    // 1️⃣ generate embedding
    const questionEmbedding = await generateEmbedding(question);

    // 2️⃣ vector search
    const chunks = await searchSimilarChunks(questionEmbedding, documentId);

    // 3️⃣ generate AI answer
    const answer = await generateAnswer(question, chunks);

    res.json({
      answer,
      sources: chunks,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Chat failed",
    });
  }
}

module.exports = {
  askQuestion,
};
