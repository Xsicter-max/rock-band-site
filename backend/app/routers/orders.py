from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..deps import get_db, get_current_admin
from ..models import Order, Event
from ..schemas import OrderCreate, OrderOut

router = APIRouter(prefix="/orders", tags=["orders"])

@router.post("/", response_model=OrderOut)
def create_order(data: OrderCreate, db: Session = Depends(get_db)):
    event = db.query(Event).get(data.event_id)
    if not event: raise HTTPException(404, "Event not found")
    left = event.tickets_total - event.tickets_sold
    if data.quantity <= 0 or data.quantity > left:
        raise HTTPException(400, f"Only {left} tickets left")
    total = event.ticket_price * data.quantity
    order = Order(event_id=event.id, customer_name=data.customer_name, email=data.email,
                  phone=data.phone, quantity=data.quantity, total=total)
    event.tickets_sold += data.quantity
    db.add(order); db.commit(); db.refresh(order)
    return order

@router.get("/", response_model=list[OrderOut])
def list_orders(db: Session = Depends(get_db), _=Depends(get_current_admin)):
    return db.query(Order).order_by(Order.created_at.desc()).all()

@router.patch("/{id}/status", response_model=OrderOut)
def update_status(id: int, status: str, db: Session = Depends(get_db), _=Depends(get_current_admin)):
    o = db.query(Order).get(id)
    if not o: raise HTTPException(404, "Not found")
    o.status = status; db.commit(); db.refresh(o)
    return o
