from dotenv import load_dotenv

load_dotenv()  # picks up backend/auth/.env when running locally

from fastapi import FastAPI

from routes import router  # noqa: E402  (routes imports database/security, which read env vars at import time — load_dotenv must run first)

app = FastAPI(title="Ibasho Auth Service", version="0.1.0")
app.include_router(router)


@app.get("/health")
def health():
    return {"status": "ok"}
