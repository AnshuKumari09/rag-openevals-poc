import { AzureOpenAI } from "openai";

import { config } from "./config";
import { getEmbedding } from "./embeddings";
import { searchVectors } from "./vectorStore";

const client = new AzureOpenAI({
  apiKey: config.apiKey,
  apiVersion: config.apiVersion,
  endpoint: config.endpoint,
});

export interface RagResponse {
  question: string;
  answer: string;
  retrieved_context: string[];
}

export async function ask(question: string): Promise<RagResponse> {

  // Step 1: Embed the question
  const embedding = await getEmbedding(question);

  // Step 2: Search Pinecone
  const matches = await searchVectors(embedding, 5);

  // Step 3: Collect retrieved chunks
  const retrievedContext = matches.map(
    (m: any) => String(m.metadata?.text ?? "")
  );

  // Step 4: Build prompt
  const prompt = `
You are a helpful assistant.

Answer ONLY using the provided context.

If the answer is not present,
reply exactly:

"I couldn't find that information in the documents."

Context:

${retrievedContext.join("\n\n----------------\n\n")}

Question:

${question}
`;

  // Step 5: Ask Azure GPT
  const response = await client.chat.completions.create({
    model: config.chatDeployment,
    temperature: 0,
    messages: [
      {
        role: "system",
        content:
          "Answer ONLY from the supplied context. Never hallucinate.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  const answer =
    response.choices[0].message.content ??
    "No answer generated.";

  return {
    question,
    answer,
    retrieved_context: retrievedContext,
  };
}