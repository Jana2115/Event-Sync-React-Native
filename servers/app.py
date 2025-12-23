from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.orm import sessionmaker, declarative_base, Session
from dotenv import load_dotenv
from google.oauth2 import service_account
from googleapiclient.discovery import build
import os

load_dotenv()
SERVICE_ACCOUNT_FILE = os.getenv("GOOGLE_SERVICE_ACCOUNT_FILE", "cal-sync-482017-63f0619c1bb1.json")
CALENDAR_ID = os.getenv("GOOGLE_CALENDAR_ID")
DATABASE_URL = "sqlite:///./events.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()

class Event(Base):
    __tablename__ = "events"
    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String)
    title = Column(String)
    date = Column(String)
    time = Column(String)
    description = Column(String)
    category = Column(String)
    google_event_id = Column(String, nullable=True)

Base.metadata.create_all(bind=engine)

app = FastAPI()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def calendar_service():
    creds = service_account.Credentials.from_service_account_file(
        SERVICE_ACCOUNT_FILE,
        scopes=["https://www.googleapis.com/auth/calendar"]
    )
    return build("calendar", "v3", credentials=creds)

class EventIn(BaseModel):
    user_email: str
    title: str
    date: str
    time: str
    description: str | None = None
    category: str

@app.post("/events")
def create_event(body: EventIn, db: Session = Depends(get_db)):
    ev = Event(**body.model_dump())
    db.add(ev)
    db.commit()
    db.refresh(ev)

    service = calendar_service()
    cal_event = {
        "summary": ev.title,
        "description": ev.description or "",
        "start": {"dateTime": f"{ev.date}T{ev.time}:00", "timeZone": "Asia/Kolkata"},
        "end": {"dateTime": f"{ev.date}T{ev.time}:00", "timeZone": "Asia/Kolkata"},
    }
    created = service.events().insert(calendarId=CALENDAR_ID, body=cal_event).execute()
    ev.google_event_id = created.get("id")
    db.commit()

    return {"id": ev.id, "google_event_id": ev.google_event_id}


@app.get("/events/{email}")
def list_events(email: str, db: Session = Depends(get_db)):
    items = db.query(Event).filter(Event.user_email == email).all()
    return {"items": [
        {
            "id": e.id,
            "title": e.title,
            "date": e.date,
            "time": e.time,
            "description": e.description,
            "category": e.category
        } for e in items
    ]}


@app.put("/events/{id}")
def update_event(id: int, body: EventIn, db: Session = Depends(get_db)):
    ev = db.query(Event).filter(Event.id == id).first()
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")

    ev.user_email = body.user_email
    ev.title = body.title
    ev.date = body.date
    ev.time = body.time
    ev.description = body.description
    ev.category = body.category
    db.commit()

    if ev.google_event_id:
        service = calendar_service()
        cal_event = {
            "summary": ev.title,
            "description": ev.description or "",
            "start": {"dateTime": f"{ev.date}T{ev.time}:00", "timeZone": "Asia/Kolkata"},
            "end": {"dateTime": f"{ev.date}T{ev.time}:00", "timeZone": "Asia/Kolkata"},
        }
        service.events().update(calendarId=CALENDAR_ID, eventId=ev.google_event_id, body=cal_event).execute()

    return {"message": "Event updated", "id": ev.id}

@app.delete("/events/{id}")
def delete_event(id: int, db: Session = Depends(get_db)):
    ev = db.query(Event).filter(Event.id == id).first()
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")

    if ev.google_event_id:
        service = calendar_service()
        service.events().delete(calendarId=CALENDAR_ID, eventId=ev.google_event_id).execute()

    db.delete(ev)
    db.commit()
    return {"message": "Event deleted"}
