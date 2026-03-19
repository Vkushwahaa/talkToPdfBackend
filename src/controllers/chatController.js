const { generateEmbedding } = require("../services/embeddingService");
const { searchSimilarChunks } = require("../services/retrievalService");
const { generateAnswer } = require("../services/llmService");
const { rerankChunks } = require("../services/rerankService");
async function askQuestion(req, res) {
  try {
    const { question, documentId } = req.body;

    // 1. Generate Question Embedding
    const questionEmbedding = await generateEmbedding(question);

    // 2. Vector Search (using your match_chunks function)
    const rawChunks = await searchSimilarChunks(
      questionEmbedding,
      documentId,
      15,
    );

    // 3. Rerank (Narrow down to top 5 most relevant)
    const rankedChunks = await rerankChunks(question, rawChunks, 5);

    // 4. Generate Answer (Extractive)
    // We send the top 5 chunks to ensure the model has enough context
    const { answer, items } = await generateAnswer(question, rankedChunks);

    if (answer === "Not found in document") {
      return res.json({ answer, citations: [] });
    }
    console.log(
      rankedChunks.map((c) => ({
        sim: c.similarity,
        containsAnswer:
          c.text.toLowerCase().includes("physical laws") ||
          c.text.toLowerCase().includes("data"),
        text: c.text,
      })),
    );
    // 5. Smart Citations: Match "items" (quotes) back to their Chunks
    // This ensures that if Gemini finds a quote in Chunk 4, we cite Chunk 4.
    const citations = [];
    const usedChunkIds = new Set();

    items.forEach((quote) => {
      const sourceChunk = rankedChunks.find((c) =>
        c.text.toLowerCase().includes(quote.toLowerCase().slice(0, 50)),
      );

      if (sourceChunk && !usedChunkIds.has(sourceChunk.id)) {
        citations.push({
          chunkId: sourceChunk.id,
          pageStart: sourceChunk.page_start,
          pageEnd: sourceChunk.page_end,
          snippet: sourceChunk.text.slice(0, 150) + "...",
        });
        usedChunkIds.add(sourceChunk.id);
      }
    });

    res.json({
      answer, // This will be the formatted list of bullets
      citations,
    });
  } catch (err) {
    console.error("Pipeline Error:", err);
    res.status(500).json({ error: "Failed to process question" });
  }
}
// async function askQuestion(req, res) {
//   try {
//     const { question, documentId } = req.body;

//     if (!question || !documentId) {
//       return res.status(400).json({
//         error: "question and documentId required",
//       });
//     }

//     // 1️⃣ generate embedding
//     const questionEmbedding = await generateEmbedding(question);

//     const chunks = await searchSimilarChunks(questionEmbedding, documentId, 20);

//     // keep basic sanity only
//     const cleaned = chunks.filter((c) => c.text.length > 80);

//     // rerank more candidates
//     let ranked = await rerankChunks(question, cleaned, 8);

//     if (!Array.isArray(ranked) || ranked.length === 0) {
//       ranked = cleaned;
//     }

//     // only the tightest evidence should reach the answer model
//     const answerChunks = ranked.slice(0, 3);

//     const answer = await generateAnswer(question, answerChunks);

//     // citations should match the same evidence used for the answer
//     const citations = answerChunks.map((c) => ({
//       chunkId: c.id,
//       pageStart: c.page_start,
//       pageEnd: c.page_end,
//       text: c.text.slice(0, 200),
//     }));
//     console.log(
//       answerChunks.map((c) => ({
//         sim: c.similarity,
//         containsAnswer:
//           c.text.toLowerCase().includes("physical laws") ||
//           c.text.toLowerCase().includes("data"),
//         text: c.text,
//       })),
//     );

//     res.json({
//       answer,
//       citations,
//     });
//   } catch (err) {
//     console.error(err);

//     res.status(500).json({
//       error: "Chat failed",
//     });
//   }
// }

module.exports = {
  askQuestion,
};
