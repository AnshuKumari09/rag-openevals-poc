import { AzureChatOpenAI } from "@langchain/openai";
import { config } from "./config";

export const chatModel = new AzureChatOpenAI({
  apiKey: config.azureApiKey,
  azureOpenAIEndpoint: config.azureEndpoint,
  azureOpenAIApiDeploymentName: config.azureDeployment,
  azureOpenAIApiVersion: config.azureApiVersion,
  temperature: 0,
});