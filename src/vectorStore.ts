import { Pinecone } from "@pinecone-database/pinecone";
import { config } from "./config";

const pc = new Pinecone({
  apiKey: config.pineconeApiKey,
});

export const index = pc.index(config.pineconeIndex);

/**
 * Store vectors in Pinecone
 */
export async function upsertVectors(
  vectors: {
    id: string;
    values: number[];
    metadata: Record<string, any>;
  }[]
) {
  console.log("Vector count:", vectors.length);

  if (vectors.length === 0) {
    console.log("No vectors to upsert, skipping.");
    return;
  }

  console.log("First vector keys:", Object.keys(vectors[0]));
  console.log("Embedding length:", vectors[0].values.length);
  console.log("First embedding value:", vectors[0].values[0]);

  // ✅ v8 SDK expects { records: [...] }, not a raw array
  await index.upsert({ records: vectors } as any);
}

/**
 * Search similar chunks
 */
export async function searchVectors(
  embedding: number[],
  topK = 5
) {
  const result = await index.query({
    vector: embedding,
    topK,
    includeMetadata: true,
  });

  return result.matches ?? [];
}