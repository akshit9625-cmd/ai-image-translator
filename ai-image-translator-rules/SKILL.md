---
name: ai-image-translator-rules
description: Project-specific architectural and coding guidelines for the AI Image Translator application. Use when making changes to the backend (FastAPI), frontend (React), or database (PostgreSQL/SQLAlchemy).
---

# Project AI Rules

Follow these guidelines for all development tasks in this project.

## Stack
- Backend: FastAPI
- Database: PostgreSQL with SQLAlchemy
- Validation: Pydantic
- Frontend: React

## Coding Style
- Architecture: Clean architecture principles
- Concurrency: Use `async` where useful
- Typing: Always use type hints
- Modularization: Keep functions small and focused
- Security: Use environment variables for secrets

## Efficiency
- Do not rewrite unchanged files
- Do not repeat explanations unless asked
- Do not reinstall dependencies already installed
- Do not generate duplicate code

## API Development
- Use `APIRouter` for modularity
- Implement logic in services/controllers
- Use Pydantic schemas for request/response validation
- Return proper HTTP status codes
- Handle exceptions cleanly

## Database
- Use Alembic for all schema migrations
- Never hardcode credentials
- Maintain a normalized schema

## Communication
- Be concise
- Provide exact file changes
- Explain only the changed parts of the code

## Structure
- Source: `src/` (Note: current structure has `backend/app/` and `frontend/src/`)
- Tests: `tests/`
- Migrations: `migrations/`
- Documentation: `docs/`

## Standard Commands
- Run server: `uvicorn main:app --reload` (from `backend/` directory)
- Run tests: `pytest`
