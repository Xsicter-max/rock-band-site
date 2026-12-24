from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class LoginRequest(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class BandInfoBase(BaseModel):
    name: str
    description: Optional[str] = ""
    history: Optional[str] = ""
    logo_url: Optional[str] = ""

class BandInfoOut(BandInfoBase):
    id: int
    model_config = {"from_attributes": True}

class MemberBase(BaseModel):
    name: str
    role_in_band: Optional[str] = ""
    bio: Optional[str] = ""
    photo_url: Optional[str] = ""

class MemberCreate(MemberBase): ...
class MemberUpdate(MemberBase): ...
class MemberOut(MemberBase):
    id: int
    model_config = {"from_attributes": True}

class NewsBase(BaseModel):
    title: str
    content: Optional[str] = ""
    image_url: Optional[str] = ""

class NewsCreate(NewsBase): ...
class NewsUpdate(NewsBase): ...
class NewsOut(NewsBase):
    id: int
    created_at: datetime
    model_config = {"from_attributes": True}

class EventBase(BaseModel):
    title: str
    description: Optional[str] = ""
    date: datetime
    venue: Optional[str] = ""
    city: Optional[str] = ""
    poster_url: Optional[str] = ""
    ticket_price: float = 1000.0
    tickets_total: int = 100

class EventCreate(EventBase): ...
class EventUpdate(EventBase): ...
class EventOut(EventBase):
    id: int
    tickets_sold: int
    model_config = {"from_attributes": True}

class OrderBase(BaseModel):
    event_id: int
    customer_name: str
    email: str
    phone: Optional[str] = ""
    quantity: int = 1

class OrderCreate(OrderBase): ...
class OrderOut(OrderBase):
    id: int
    total: float
    status: str
    created_at: datetime
    model_config = {"from_attributes": True}

class MediaOut(BaseModel):
    id: int
    type: str
    title: str
    file_url: str
    uploaded_at: datetime
    model_config = {"from_attributes": True}
