from fastapi import Depends, HTTPException, Header
from sqlalchemy.orm import Session
from .database import SessionLocal
from .security import decode_token

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_admin(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Not authenticated")
    token = authorization.split(" ", 1)[1]
    payload = decode_token(token)
    if not payload or payload.get("role") != "admin":
        raise HTTPException(401, "Not admin")
    return payload
