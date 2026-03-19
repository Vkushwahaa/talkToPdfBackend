const supabase = require("../config/supabaseClient");

async function searchSimilarChunks(embedding, documentId, limit = 20) {
  const { data, error } = await supabase.rpc("match_chunks", {
    query_embedding: embedding,
    match_count: limit,
    doc_id: documentId,
  });

  if (error) {
    throw error;
  }

  return data;
}

module.exports = {
  searchSimilarChunks,
};
