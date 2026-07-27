import os
from typing import List
from dotenv import load_dotenv
from openai import AsyncAzureOpenAI

load_dotenv()

_client = AsyncAzureOpenAI(
    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
    api_key=os.getenv("AZURE_OPENAI_KEY"),
    api_version=os.getenv("AZURE_OPENAI_API_VERSION"),
)

_EMBEDDING_MODEL = os.getenv(
    "AZURE_EMBEDDING_DEPLOYMENT",
    "text-embedding-3-small",
)


async def get_embedding(text: str) -> List[float]:
    response = await _client.embeddings.create(
        model=_EMBEDDING_MODEL,
        input=text.strip() or " "
    )
    return response.data[0].embedding