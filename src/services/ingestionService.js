const { splitTextIntoChunks } = require("./chunkService");
const { generateEmbedding } = require("./embeddingService");
const { storeChunks } = require("./chunkStorageService");

async function processDocument(pages, documentId) {
  const allChunks = [];

  let index = 0; // global chunk index across whole document

  for (const page of pages) {
    const pageChunks = splitTextIntoChunks(page.text);

    for (let chunk of pageChunks) {
      const embedding = await generateEmbedding(chunk.text);

      chunk.embedding = embedding;
      chunk.page_start = page.page;
      chunk.page_end = page.page;
      chunk.chunk_index = index++;

      console.log("CHUNK PAGE:", chunk.page_start);

      allChunks.push(chunk);
    }
  }

  await storeChunks(allChunks, documentId);
}

module.exports = {
  processDocument,
};
