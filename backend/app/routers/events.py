from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from ..deps import get_db, get_current_admin
from ..models import Event
from ..schemas import EventCreate, EventUpdate, EventOut

router = APIRouter(prefix="/events", tags=["events"])

@router.get("/", response_model=list[EventOut])
def list_events(upcoming: bool | None = None, db: Session = Depends(get_db)):
    q = db.query(Event)
    if upcoming is True: q = q.filter(Event.date >= datetime.utcnow())
    elif upcoming is False: q = q.filter(Event.date < datetime.utcnow())
    return q.order_by(Event.date).all()

@router.get("/{id}", response_model=EventOut)
def get_event(id: int, db: Session = Depends(get_db)):
    e = db.query(Event).get(id)
    if not e: raise HTTPException(404, "Not found")
    return e

@router.post("/", response_model=EventOut)
def create_event(data: EventCreate, db: Session = Depends(get_db), _=Depends(get_current_admin)):
    e = Event(**data.model_dump()); db.add(e); db.commit(); db.refresh(e)
    return e

@router.put("/{id}", response_model=EventOut)
def update_event(id: int, data: EventUpdate, db: Session = Depends(get_db), _=Depends(get_current_admin)):
    e = db.query(Event).get(id)
    if not e: raise HTTPException(404, "Not found")
    for k, v in data.model_dump().items(): setattr(e, k, v)
    db.commit(); db.refresh(e)
    return e

@router.delete("/{id}")
def delete_event(id: int, db: Session = Depends(get_db), _=Depends(get_current_admin)):
    e = db.query(Event).get(id)
    if not e: raise HTTPException(404, "Not found")
    db.delete(e); db.commit()
    return {"ok": True}
