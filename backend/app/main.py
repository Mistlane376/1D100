from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.db import init_db
from app.routers import auth


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="1D100 API", lifespan=lifespan)

app.include_router(auth.router)


@app.get("/api/health")
def health():
    return {"ok": True}