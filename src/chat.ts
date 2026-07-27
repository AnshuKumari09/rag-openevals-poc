import { getEmbedding } from "./embeddings";
import { searchVectors } from "./vectorStore";
import { chatModel } from "./llm";

export async function ask(question: string) {
  // embedding
  const embedding = await getEmbedding(question);

  // retrieve
  const matches = await searchVectors(embedding);

  const context = matches
    .map((m) => m.metadata?.text)
    .join("\n\n");

  const prompt = `
You are an AI assistant.

Answer ONLY using the provided context.

Context:
${context}

Question:
${question}
`;

  const response = await chatModel.invoke(prompt);

  return {
    question,
    answer: response.content,
    retrieved_context: matches.map((m) => m.metadata?.text),
  };
}