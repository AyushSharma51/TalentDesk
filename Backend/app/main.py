from fastapi import FastAPI
from fastapi import Depends
from app.core.dependencies import require_super_admin
from app.routes.companies import router as companies_router
from fastapi.middleware.cors import CORSMiddleware
from app.routes.users import router as users_router
from app.routes.auth import router as auth_router
from app.routes.resumes import router as resumes_router
from app.routes.jobs import router as jobs_router
from app.routes.applicants import router as applicants_router
from app.routes.interviews import router as interviews_router
from app.routes.dashboard import router as dashboard_router
from app.routes.website_nbmc.public_jobs import (
    router as public_jobs_router,
)

from app.routes.website_nbmc.applications import (
    router as applications_router,
)
from app.routes.website_nbmc.enquiries import (
    router as enquiries_router,
)


app = FastAPI(
    title="NBMC & Sofsure HR System",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "https://talent-desk-nine.vercel.app",
        "https://nbmcwebtest1.vercel.app",
        "https://sofsure-project.vercel.app",
        "https://sofsure-website.vercel.app",
        "https://www.sofsure.com",
        "https://sofsure.com",
        "https://www.nbmcanalytics.com",
        "https://nbmcanalytics.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(users_router)
app.include_router(
    companies_router,
    dependencies=[Depends(require_super_admin)],
)
app.include_router(auth_router)
app.include_router(resumes_router)
app.include_router(jobs_router)
app.include_router(applicants_router)
app.include_router(interviews_router)
app.include_router(dashboard_router)
app.include_router(public_jobs_router)
app.include_router(applications_router)
app.include_router(enquiries_router)

#-------------------------------------------------------------------------------------

@app.get("/health", tags=["Health Check"])
def health_check():
    return {
        "status": "ok",
        "message": "HR System backend is running",
    }
