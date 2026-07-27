import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
});

export const config = {
  azureEndpoint: process.env.AZURE_OPENAI_ENDPOINT!,
  azureApiKey: process.env.AZURE_OPENAI_API_KEY!,
  azureApiVersion: process.env.AZURE_OPENAI_API_VERSION!,
  azureDeployment: process.env.AZURE_OPENAI_MINI_DEPLOYMENT!,

  embeddingDeployment: process.env.AZURE_OPENAI_EMBEDDING_DEPLOYMENT!,
  embeddingDimensions: Number(process.env.AZURE_EMBEDDING_DIMENSIONS),

  pineconeApiKey: process.env.PINECONE_API_KEY!,
  pineconeIndex: process.env.PINECONE_INDEX_NAME!,
};

console.log("Endpoint:", config.azureEndpoint);
console.log("Deployment:", config.azureDeployment);
console.log("Embedding:", config.embeddingDeployment);
console.log("Index:", config.pineconeIndex);