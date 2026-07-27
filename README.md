# RAG OpenEvals POC

A Proof of Concept (POC) demonstrating a Retrieval-Augmented Generation (RAG) pipeline with automated evaluation using OpenEvals.

## Features

- Document ingestion (.pdf, .docx)
- Chunking using LangChain
- Azure OpenAI Embeddings
- Pinecone Vector Database
- Retrieval-Augmented Generation (RAG)
- REST API using Express
- Automated evaluation using OpenEvals
- LLM-as-Judge metrics
  - Groundedness
  - Helpfulness
  - Retrieval Relevance
- Markdown evaluation reports

---

## Tech Stack

- TypeScript
- Node.js
- LangChain
- Azure OpenAI
- Pinecone
- Express
- OpenEvals

---

## Project Structure

```
rag-openevals-poc/
│
├── docs/                 # Knowledge base documents
├── src/
│   ├── chat.ts
│   ├── chunk.ts
│   ├── config.ts
│   ├── embeddings.ts
│   ├── ingest.ts
│   ├── llm.ts
│   ├── loaders.ts
│   ├── server.ts
│   └── vectorStore.ts
│
├── eval/
│   ├── evaluator.ts
│   ├── report.ts
│   ├── questions.json
│   └── evaluation-report.md
│
├── package.json
└── README.md
```

---

## Setup

### Install dependencies

```bash
npm install
```

---

### Configure environment

Create a `.env` file.

```
AZURE_OPENAI_ENDPOINT=...
AZURE_OPENAI_API_KEY=...
AZURE_OPENAI_API_VERSION=...
AZURE_OPENAI_EMBEDDING_DEPLOYMENT=...
AZURE_OPENAI_MINI_DEPLOYMENT=...

PINECONE_API_KEY=...
PINECONE_INDEX_NAME=...
```

---

## Ingest Documents

Place documents inside:

```
docs/
```

Run

```bash
npx tsx src/ingest.ts
```

This will

- Load documents
- Split into chunks
- Generate embeddings
- Upload vectors to Pinecone

---

## Start Server

```bash
npx tsx src/server.ts
```

Server

```
http://localhost:8000
```

---

## Run Evaluation

Navigate to

```
eval/
```

Run

```bash
npx tsx evaluator.ts
```

The evaluator

- Reads questions
- Calls the RAG API
- Evaluates answers using OpenEvals
- Saves results

---

## Generate Report

```bash
npx tsx report.ts
```

This generates

```
evaluation-report.md
```

containing

- Pass rates
- Failed samples
- Judge comments
- Overall RAG quality summary

---

## Evaluation Metrics

- Groundedness
- Helpfulness
- Retrieval Relevance

---

## Example Questions

```json
[
  {
    "question": "What is cancellation policy?"
  },
  {
    "question": "How can I reschedule my demo session?"
  },
  {
    "question": "Can support reserve a tutor for me?"
  }
]
```

---

## Workflow

```
Documents
      │
      ▼
Document Loader
      │
      ▼
Chunking
      │
      ▼
Azure Embeddings
      │
      ▼
Pinecone
      │
      ▼
Retriever
      │
      ▼
Azure OpenAI
      │
      ▼
Answer
      │
      ▼
OpenEvals
      │
      ▼
Evaluation Report
```

---

## Future Improvements

- Hybrid Search
- Metadata Filtering
- Reranking
- Streaming Responses
- Automated CI Evaluation
- Hallucination Detection