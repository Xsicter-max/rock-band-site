from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..deps import get_db, get_current_admin
from ..models import BandInfo, Member
from ..schemas import BandInfoBase, BandInfoOut, MemberCreate, MemberUpdate, MemberOut

router = APIRouter(tags=["band"])

@router.get("/band", response_model=BandInfoOut)
def get_band(db: Session = Depends(get_db)):
    info = db.query(BandInfo).first()
    if not info:
        info = BandInfo(name="Рок-группа", description="", history="")
        db.add(info); db.commit(); db.refresh(info)
    return info

@router.put("/band", response_model=BandInfoOut)
def update_band(data: BandInfoBase, db: Session = Depends(get_db), _=Depends(get_current_admin)):
    info = db.query(BandInfo).first()
    if not info:
        info = BandInfo(); db.add(info)
    for k, v in data.model_dump().items(): setattr(info, k, v)
    db.commit(); db.refresh(info)
    return info

@router.get("/members", response_model=list[MemberOut])
def list_members(db: Session = Depends(get_db)):
    return db.query(Member).all()

@router.post("/members", response_model=MemberOut)
def create_member(data: MemberCreate, db: Session = Depends(get_db), _=Depends(get_current_admin)):
    m = Member(**data.model_dump()); db.add(m); db.commit(); db.refresh(m)
    return m

@router.put("/members/{id}", response_model=MemberOut)
def update_member(id: int, data: MemberUpdate, db: Session = Depends(get_db), _=Depends(get_current_admin)):
    m = db.query(Member).get(id)
    if not m: raise HTTPException(404, "Not found")
    for k, v in data.model_dump().items(): setattr(m, k, v)
    db.commit(); db.refresh(m)
    return m

@router.delete("/members/{id}")
def delete_member(id: int, db: Session = Depends(get_db), _=Depends(get_current_admin)):
    m = db.query(Member).get(id)
    if not m: raise HTTPException(404, "Not found")
    db.delete(m); db.commit()
    return {"ok": True}
