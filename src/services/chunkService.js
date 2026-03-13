function splitTextIntoChunks(text, chunkSize = 800, overlap = 150) {
  const chunks = [];

  let start = 0;
  let index = 0;

  while (start < text.length) {
    const end = start + chunkSize;

    const chunkText = text.slice(start, end);

    chunks.push({
      chunk_index: index,
      text: chunkText,
    });

    start += chunkSize - overlap;
    index++;
  }

  return chunks;
}

module.exports = {
  splitTextIntoChunks,
};
