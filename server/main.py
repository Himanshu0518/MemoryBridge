import sys
import os
import types

current_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(current_dir)

if parent_dir not in sys.path:
    sys.path.insert(0, parent_dir)
if current_dir not in sys.path:
    sys.path.insert(0, current_dir)

# Ensure 'server' package resolves correctly both locally and in cloud container root
if "server" not in sys.modules:
    server_pkg = types.ModuleType("server")
    server_pkg.__path__ = [current_dir]
    server_pkg.__file__ = os.path.join(current_dir, "__init__.py")
    sys.modules["server"] = server_pkg

import socketio

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from server.config.db import Base, engine
from server.core.api_error import ApiError
from server.core.exception_handler import api_error_handler
from server.config.socket_server import sio

# Register all models with SQLAlchemy before create_all
from server.models import User, Patient, Person, FaceEmbedding
from server.models import Conversation, Transcript, Summary
from server.models import Location, RoutineItem

from contextlib import asynccontextmanager

# Routers
from server.routers.auth import router as auth_router
from server.routers.user import router as user_router
from server.routers.patient import router as patient_router
from server.routers.recognition import router as recognition_router
from server.routers.transcription import router as transcription_router
from server.routers.tracking import router as tracking_router
from server.routers.routine import router as routine_router

# Import transcription module so Socket.IO event handlers are registered
import server.routers.transcription  # noqa: F401


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create DB tables non-blockingly on startup
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as e:
        print(f"Warning: Database create_all failed on startup: {e}")
    yield


app = FastAPI(
    title="MemoryBridge API",
    description="AI-assisted memory support system for Alzheimer's patients.",
    version="1.0.0",
    lifespan=lifespan,
)


@app.get("/")
def root():
    return {"status": "ok", "service": "MemoryBridge API"}


@app.get("/health")
def health():
    return {"status": "healthy"}

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "http://localhost:8081",
        "http://127.0.0.1:8081",
        "http://localhost:8082",
        "http://127.0.0.1:8082",
        
    ],
    # Also allow private LAN origins so a phone on the same network can reach
    # the API from a browser (Expo web): 192.168.x.x, 10.x.x.x, 172.16-31.x.x
    # as well as FastAPI Cloud and Vercel domains
    allow_origin_regex=(
        r"^https?://(localhost|127\.0\.0\.1|"
        r"192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|"
        r"172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|"
        r".*\.fastapicloud\.dev|.*\.vercel\.app)(:\d+)?$"
    ),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_exception_handler(ApiError, api_error_handler)

app.include_router(auth_router)
app.include_router(user_router)
app.include_router(patient_router)
app.include_router(recognition_router)
app.include_router(transcription_router)
app.include_router(tracking_router)
app.include_router(routine_router)

# ── Socket.IO + FastAPI ASGI app ──────────────────────────────────────────────
# Mount Socket.IO onto FastAPI so `fastapi run` serves both HTTP and WS:
sio_app = socketio.ASGIApp(sio, socketio_path="")
app.mount("/socket.io", sio_app)

# Wrap the FastAPI app with Socket.IO for backwards compatibility with `uvicorn main:application`:
application = socketio.ASGIApp(sio, other_asgi_app=app)
