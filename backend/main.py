from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import endpoints
from app.db.base import Base, engine

# Create tables (In production, use Alembic)
Base.metadata.create_all(bind=engine)

def migrate_db():
    from sqlalchemy import text
    from app.db.base import SessionLocal
    db = SessionLocal()
    try:
        # Check if settings_json exists in users table (manual migration)
        db.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS settings_json JSONB DEFAULT '{}'::jsonb"))
        # Allow hashed_password to be null for existing users if needed
        db.execute(text("ALTER TABLE users ALTER COLUMN hashed_password DROP NOT EXISTS"))
        db.commit()
    except Exception as e:
        print(f"Migration hint (ignore if sqlite or columns exist): {e}")
    finally:
        db.close()

DEFAULT_USER_ID = "00000000-0000-0000-0000-000000000000"


def init_default_user():
    from app.db.base import SessionLocal
    from app.models.translation import User
    import uuid
    db = SessionLocal()
    try:
        user_uuid = uuid.UUID(DEFAULT_USER_ID)
        user = db.query(User).filter(User.id == user_uuid).first()
        if not user:
            user = User(
                id=user_uuid,
                email="default@lumina.ai",
                hashed_password=None,
                settings_json={"theme": "dark", "notifications": True}
            )
            db.add(user)
            db.commit()
    finally:
        db.close()

app = FastAPI(title="AI Image Translator API", version="1.0.0")

@app.on_event("startup")
async def startup_event():
    migrate_db()
    init_default_user()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(endpoints.router, prefix="/api/v1")

@app.get("/")
def health_check():
    return {"status": "healthy", "service": "AI Image Translator API"}
