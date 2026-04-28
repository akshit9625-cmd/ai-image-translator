import uuid
from sqlalchemy import Column, String, ForeignKey, JSON, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from app.db.base import Base

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=True)
    settings_json = Column(JSON, default={"theme": "dark", "notifications": True})
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Preset(Base):
    __tablename__ = "presets"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    source_lang = Column(String(10))
    target_lang = Column(String(10))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class EmailVerification(Base):
    __tablename__ = "email_verifications"
    email = Column(String, primary_key=True)
    code = Column(String(6), nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)

class SystemSetting(Base):
    __tablename__ = "system_settings"
    key = Column(String, primary_key=True)
    value = Column(JSON, nullable=False)

class Translation(Base):
    __tablename__ = "translations"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    source_image = Column(String, nullable=False)
    processed_image = Column(String, nullable=False)
    source_lang = Column(String(10))
    target_lang = Column(String(10))
    metadata_json = Column(JSON) 
    status = Column(String, default="completed")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
