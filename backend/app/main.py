from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.db import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="1D100 API", lifespan=lifespan)


@app.get("/api/health")
def health():
    return {"ok": True}