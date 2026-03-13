const supabase = require("../config/supabaseClient");

async function storeChunks(chunks, documentId) {
  const rows = chunks.map((chunk) => ({
    document_id: documentId,
    chunk_index: chunk.chunk_index,
    text: chunk.text,
    token_count: chunk.text.length,
    embedding: chunk.embedding,
  }));

  const { error } = await supabase.from("chunks").insert(rows);

  if (error) {
    throw error;
  }
}

module.exports = {
  storeChunks,
};
