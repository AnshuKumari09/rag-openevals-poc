import { AzureOpenAI } from "openai";
import { config } from "./config";

const client = new AzureOpenAI({
  apiKey: config.azureApiKey,
  apiVersion: config.azureApiVersion,
  endpoint: config.azureEndpoint,
});

export async function getEmbedding(text: string): Promise<number[]> {
  const response = await client.embeddings.create({
    model: config.embeddingDeployment,
    input: text,
  });

  return response.data[0].embedding;
}