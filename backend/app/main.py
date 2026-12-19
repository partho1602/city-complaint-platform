from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app import models
from app.config import FRONTEND_URL
from app.database import Base, engine
from app.routers import auth, categories, complaints

try:
    Base.metadata.create_all(bind=engine)
except Exception as error:
    print(f"Could not create tables on startup: {error}")

app = FastAPI(title="City Complaint & Service Request Platform API")

allowed_origins = ["http://localhost:5173", "http://127.0.0.1:5173"]
allowed_origins += [
    url.strip().rstrip("/") for url in FRONTEND_URL.split(",") if url.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://city-complaint-platform(-[a-z0-9-]+)?\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(categories.router)
app.include_router(complaints.router)


@app.get("/")
def root():
    return {"message": "City Complaint API is running"}


@app.get("/health/db")
def health_db():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    return {"database": "connected"}