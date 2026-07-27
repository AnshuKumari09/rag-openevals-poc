from pathlib import Path
import asyncio

from langchain_community.document_loaders import Docx2txtLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.storage.embeddings import get_embedding
from app.storage.vector_store import index


async def ingest_docx(doc_path: str):

    loader = Docx2txtLoader(doc_path)
    docs = loader.load()

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
    )

    chunks = splitter.split_documents(docs)

    vectors = []

    for i, chunk in enumerate(chunks):
        embedding = await get_embedding(chunk.page_content)

        vectors.append(
            {
                "id": f"{Path(doc_path).stem}-{i}",
                "values": embedding,
                "metadata": {
                    "text": chunk.page_content,
                    "file": Path(doc_path).name,
                },
            }
        )

    index.upsert(vectors=vectors)

    print(f"{doc_path} uploaded successfully")


async def main():
    docs = list(Path("docs").glob("*.docx"))
    print("DOCX files:", docs)

    for doc in docs:
        await ingest_docx(str(doc))


if __name__ == "__main__":
    asyncio.run(main())