const { splitTextIntoChunks } = require("./chunkService");
const { generateEmbedding } = require("./embeddingService");
const { storeChunks } = require("./chunkStorageService");

async function processDocument(text, documentId) {
  const chunks = splitTextIntoChunks(text);

  for (let chunk of chunks) {
    const embedding = await generateEmbedding(chunk.text);

    chunk.embedding = embedding;
  }

  await storeChunks(chunks, documentId);
}

module.exports = {
  processDocument,
};
