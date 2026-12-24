from app.database import SessionLocal, Base, engine
from app.models import User
from app.security import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()
email, password = "admin@example.com", "admin123"
if not db.query(User).filter_by(email=email).first():
    db.add(User(email=email, password_hash=hash_password(password), role="admin"))
    db.commit()
    print(f"Admin created: {email} / {password}")
else:
    print("Admin already exists")
db.close()
