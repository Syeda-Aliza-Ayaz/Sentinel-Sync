import json

from dotenv import load_dotenv

load_dotenv()  # picks up services/ai_assistant/.env when running locally

from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse

from models import QueryRequest
from retrieval import retrieve_guidelines, stream_answer

app = FastAPI(title="Ibasho AI FAQ Assistant", version="0.1.0")


@app.get("/health")
def health():
    return {"status": "ok"}


def _sse(event: str, data: dict | str) -> str:
    payload = data if isinstance(data, str) else json.dumps(data)
    return f"event: {event}\ndata: {payload}\n\n"


@app.post("/api/faq/query")
def query_faq(payload: QueryRequest):
    """Retrieval-augmented FAQ endpoint.

    Vector-matches the question against embedded campus guidelines in
    Milvus, then streams the LLM's answer back as Server-Sent Events:
    one `sources` event (which guideline docs were matched), a `token`
    event per generated chunk, and a final `done` event.
    """
    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="question must not be empty")

    docs = retrieve_guidelines(question)

    def event_stream():
        sources = sorted({doc.metadata.get("source", "unknown") for doc in docs})
        yield _sse("sources", {"sources": sources})
        for token in stream_answer(question, docs):
            yield _sse("token", {"text": token})
        yield _sse("done", {})

    return StreamingResponse(event_stream(), media_type="text/event-stream")
