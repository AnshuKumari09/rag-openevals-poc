import path from "path";
import samples from "./sample-data.json";
import fs from "fs";
import readline from "readline";
import dotenv from "dotenv";

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

import { AzureChatOpenAI } from "@langchain/openai";
import {
  createLLMAsJudge,
  RAG_GROUNDEDNESS_PROMPT,
  RAG_HELPFULNESS_PROMPT,
  RAG_RETRIEVAL_RELEVANCE_PROMPT,
} from "openevals";

console.log("Endpoint:", process.env.AZURE_OPENAI_ENDPOINT);
console.log("API Version:", process.env.AZURE_OPENAI_API_VERSION);
console.log("Deployment:", process.env.AZURE_OPENAI_MINI_DEPLOYMENT);

const judge = new AzureChatOpenAI({
  apiKey: process.env.AZURE_OPENAI_API_KEY!,
  azureOpenAIEndpoint: process.env.AZURE_OPENAI_ENDPOINT!,
  azureOpenAIApiDeploymentName:
    process.env.AZURE_OPENAI_MINI_DEPLOYMENT!,
  azureOpenAIApiVersion:
    process.env.AZURE_OPENAI_API_VERSION!,
  temperature: 0,
});

const groundednessEvaluator = createLLMAsJudge({
  prompt: RAG_GROUNDEDNESS_PROMPT,
  feedbackKey: "groundedness",
  judge,
});

const helpfulnessEvaluator = createLLMAsJudge({
  prompt: RAG_HELPFULNESS_PROMPT,
  feedbackKey: "helpfulness",
  judge,
});

const retrievalEvaluator = createLLMAsJudge({
  prompt: RAG_RETRIEVAL_RELEVANCE_PROMPT,
  feedbackKey: "retrieval_relevance",
  judge,
});

async function evaluate(question: string) {
  console.log("\nCalling RAG server...\n");

  const response = await fetch("http://localhost:8000/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question,
    }),
  });

  if (!response.ok) {
    console.error(await response.text());
    return;
  }

  const result = await response.json();

  console.log("\n=========== QUESTION ===========");
  console.log(result.question);

  console.log("\n=========== ANSWER ===========");
  console.log(result.answer);

  console.log("\nRetrieved Chunks:", result.retrieved_context.length);

  const context = {
    documents: result.retrieved_context,
  };

  const [groundedness, helpfulness, retrieval] =
    await Promise.all([
      groundednessEvaluator({
        context,
        outputs: result.answer,
      }),

      helpfulnessEvaluator({
        inputs: result.question,
        outputs: result.answer,
      }),

      retrievalEvaluator({
        inputs: result.question,
        context,
      }),
    ]);

  console.log("\n=========== EVALUATION ===========");

  console.log("\nGroundedness");
  console.dir(groundedness, { depth: null });

  console.log("\nHelpfulness");
  console.dir(helpfulness, { depth: null });

  console.log("\nRetrieval Relevance");
  console.dir(retrieval, { depth: null });

  const report = {
    timestamp: new Date().toISOString(),

    question: result.question,

    answer: result.answer,

    retrieved_context: result.retrieved_context,

    groundedness,

    helpfulness,

    retrieval_relevance: retrieval,
  };

  return report;
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function main() {
  const reports = [];

  for (const sample of samples) {
    const report = await evaluate(sample.question);
    reports.push(report);
  }

  fs.writeFileSync(
    "evaluation-report.json",
    JSON.stringify(reports, null, 2)
  );

  console.log("\n✅ Saved: evaluation-report.json");
}

main().catch(console.error);
