import os, uuid, shutil
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from ..deps import get_db, get_current_admin
from ..models import Media
from ..schemas import MediaOut

router = APIRouter(prefix="/media", tags=["media"])
UPLOAD_DIR = "uploads/media"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("/", response_model=list[MediaOut])
def list_media(type: str | None = None, db: Session = Depends(get_db)):
    q = db.query(Media)
    if type: q = q.filter(Media.type == type)
    return q.order_by(Media.uploaded_at.desc()).all()

@router.post("/", response_model=MediaOut)
def upload_media(file: UploadFile = File(...), type: str = Form(...), title: str = Form(""),
                 db: Session = Depends(get_db), _=Depends(get_current_admin)):
    ext = os.path.splitext(file.filename or "")[1]
    name = f"{uuid.uuid4().hex}{ext}"
    path = os.path.join(UPLOAD_DIR, name)
    with open(path, "wb") as f: shutil.copyfileobj(file.file, f)
    m = Media(type=type, title=title, file_url=f"/uploads/media/{name}")
    db.add(m); db.commit(); db.refresh(m)
    return m

@router.delete("/{id}")
def delete_media(id: int, db: Session = Depends(get_db), _=Depends(get_current_admin)):
    m = db.query(Media).get(id)
    if not m: raise HTTPException(404, "Not found")
    file_path = m.file_url.lstrip("/")
    if os.path.exists(file_path): os.remove(file_path)
    db.delete(m); db.commit()
    return {"ok": True}
