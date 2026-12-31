from fastapi import FastAPI
from filesure.api.routes import router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="FileSure",
    description="Company Filing Analysis and Financial Insights",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173",
                    "https://filesure-company-story-topaz-three.vercel.app/"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)