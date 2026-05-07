from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.models import Base
from app.db import engine
from app.routers import dashboard, health, sensor_data


def create_app() -> FastAPI:
    @asynccontextmanager
    async def lifespan(_: FastAPI):
        # For hackathon speed. Swap to Alembic migrations later.
        Base.metadata.create_all(bind=engine)
        yield

    app = FastAPI(title=settings.api_title, version=settings.api_version, lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router)
    app.include_router(sensor_data.router)
    app.include_router(dashboard.router)

    return app


app = create_app()

