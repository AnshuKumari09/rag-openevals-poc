import fs from "fs";
import path from "path";

import { loadDoc } from "./docLoader";
import { splitText } from "./splitter";
import { getEmbedding } from "./embeddings";
import { upsertVectors } from "./vectorStore";

async function ingestDocument(filePath: string) {
  console.log(`\nProcessing: ${path.basename(filePath)}`);

  // 1. Read document
  const text = await loadDoc(filePath);

  // 2. Split into chunks
  const chunks = splitText(text);

  console.log(`Chunks created: ${chunks.length}`);

  const vectors = [];

  // 3. Generate embedding for every chunk
  for (let i = 0; i < chunks.length; i++) {
    console.log(`Embedding chunk ${i + 1}/${chunks.length}`);

    const embedding = await getEmbedding(chunks[i]);

    vectors.push({
      id: `${path.parse(filePath).name}-${i}`,
      values: embedding,
      metadata: {
        text: chunks[i],
        file: path.basename(filePath),
        chunk: i,
      },
    });
  }
  console.log("Vectors length =", vectors.length);
  console.log(JSON.stringify(vectors[0], null, 2));
  // 4. Upload to Pinecone
  await upsertVectors(vectors);
  console.log("Vectors count:", vectors.length);
  console.log(vectors[0]);

  console.log(`Finished: ${path.basename(filePath)}`);
}

async function main() {
  const docsFolder = path.join(process.cwd(), "docs");

  if (!fs.existsSync(docsFolder)) {
    throw new Error("docs folder not found.");
  }

  const files = fs
    .readdirSync(docsFolder)
    .filter((file) => file.endsWith(".docx"));

  if (files.length === 0) {
    console.log("No DOCX files found.");
    return;
  }

  console.log(`Found ${files.length} documents.\n`);

  for (const file of files) {
    await ingestDocument(path.join(docsFolder, file));
  }

  console.log("\nAll documents indexed successfully.");
}

main().catch(console.error);