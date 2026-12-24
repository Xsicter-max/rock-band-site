import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .database import Base, engine
from . import models
from .routers import auth, band, news, events, orders, media

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Rock Band API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

os.makedirs("uploads/media", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

for r in (auth, band, news, events, orders, media):
    app.include_router(r.router)

static_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "static"))
if os.path.isdir(static_dir):
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")
