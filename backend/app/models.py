from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey
from datetime import datetime
from .database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="admin")

class BandInfo(Base):
    __tablename__ = "band_info"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False, default="Рок-группа")
    description = Column(Text, default="")
    history = Column(Text, default="")
    logo_url = Column(String, default="")

class Member(Base):
    __tablename__ = "members"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    role_in_band = Column(String, default="")
    bio = Column(Text, default="")
    photo_url = Column(String, default="")

class News(Base):
    __tablename__ = "news"
    id = Column(Integer, primary_key=True)
    title = Column(String, nullable=False)
    content = Column(Text, default="")
    image_url = Column(String, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

class Event(Base):
    __tablename__ = "events"
    id = Column(Integer, primary_key=True)
    title = Column(String, nullable=False)
    description = Column(Text, default="")
    date = Column(DateTime, nullable=False)
    venue = Column(String, default="")
    city = Column(String, default="")
    poster_url = Column(String, default="")
    ticket_price = Column(Float, default=1000.0)
    tickets_total = Column(Integer, default=100)
    tickets_sold = Column(Integer, default=0)

class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    customer_name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    phone = Column(String, default="")
    quantity = Column(Integer, nullable=False, default=1)
    total = Column(Float, nullable=False, default=0.0)
    status = Column(String, default="new")
    created_at = Column(DateTime, default=datetime.utcnow)

class Media(Base):
    __tablename__ = "media"
    id = Column(Integer, primary_key=True)
    type = Column(String, nullable=False)
    title = Column(String, default="")
    file_url = Column(String, nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
