from fastapi import FastAPI
from pydantic import BaseModel

from app.services.chat import ask

app = FastAPI()


class ChatRequest(BaseModel):
    question: str


@app.post("/chat")
async def chat(req: ChatRequest):
    return await ask(req.question)