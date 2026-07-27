import os

from openai import AsyncAzureOpenAI

from app.storage.embeddings import get_embedding
from app.storage.vector_store import index

client = AsyncAzureOpenAI(
    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
    api_key=os.getenv("AZURE_OPENAI_KEY"),
    api_version=os.getenv("AZURE_OPENAI_API_VERSION"),
)

DEPLOYMENT = os.getenv("AZURE_DEPLOYMENT_NAME")


SYSTEM_PROMPT = """
You are a helpful assistant.

Answer ONLY from the retrieved context.

If the answer is not present, say:
'I couldn't find that information in the documents.'
"""


async def ask(question: str):

    embedding = await get_embedding(question)

    results = index.query(
        vector=embedding,
        top_k=5,
        include_metadata=True,
    )

    print("\nRetrieved Chunks:\n")

    for match in results["matches"]:
        print(match["metadata"])

        context = "\n\n".join(
            match["metadata"]["text"]
            for match in results["matches"]
        )

    messages = [
        {
            "role": "system",
            "content": SYSTEM_PROMPT,
        },
        {
            "role": "user",
            "content": f"""
Context:

{context}

Question:

{question}
""",
        },
    ]

    response = await client.chat.completions.create(
        model=DEPLOYMENT,
        messages=messages,
        temperature=0,
    )

    return {
        "question": question,
        "answer": response.choices[0].message.content,
        "retrieved_context": [
            match["metadata"]["text"]
            for match in results["matches"]
        ],
    }

import asyncio


async def main():

    while True:

        q = input("Question: ")

        if q == "exit":
            break

        result = await ask(q)

        print("\nANSWER:\n")
        print(result["answer"])

        print("\nRetrieved Context:\n")
        print(result["context"])


if __name__ == "__main__":
    asyncio.run(main())