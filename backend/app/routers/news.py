from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..deps import get_db, get_current_admin
from ..models import News
from ..schemas import NewsCreate, NewsUpdate, NewsOut

router = APIRouter(prefix="/news", tags=["news"])

@router.get("/", response_model=list[NewsOut])
def list_news(db: Session = Depends(get_db)):
    return db.query(News).order_by(News.created_at.desc()).all()

@router.get("/{id}", response_model=NewsOut)
def get_news(id: int, db: Session = Depends(get_db)):
    n = db.query(News).get(id)
    if not n: raise HTTPException(404, "Not found")
    return n

@router.post("/", response_model=NewsOut)
def create_news(data: NewsCreate, db: Session = Depends(get_db), _=Depends(get_current_admin)):
    n = News(**data.model_dump()); db.add(n); db.commit(); db.refresh(n)
    return n

@router.put("/{id}", response_model=NewsOut)
def update_news(id: int, data: NewsUpdate, db: Session = Depends(get_db), _=Depends(get_current_admin)):
    n = db.query(News).get(id)
    if not n: raise HTTPException(404, "Not found")
    for k, v in data.model_dump().items(): setattr(n, k, v)
    db.commit(); db.refresh(n)
    return n

@router.delete("/{id}")
def delete_news(id: int, db: Session = Depends(get_db), _=Depends(get_current_admin)):
    n = db.query(News).get(id)
    if not n: raise HTTPException(404, "Not found")
    db.delete(n); db.commit()
    return {"ok": True}
