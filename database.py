from sqlalchemy import create_engine, Column, String, Text, event
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = "sqlite:///./ework.db"
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False, "timeout": 30},
)

# Activează WAL mode — permite citiri concurente fără blocare
@event.listens_for(engine, "connect")
def set_wal_mode(dbapi_conn, _):
    cursor = dbapi_conn.cursor()
    cursor.execute("PRAGMA journal_mode=WAL")
    cursor.execute("PRAGMA synchronous=NORMAL")
    cursor.close()

SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id            = Column(String, primary_key=True)
    username      = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role          = Column(String, default="user")

class EditorState(Base):
    __tablename__ = "editor_state"
    id      = Column(String, primary_key=True, default="singleton")
    content = Column(Text, default="<h2>Proiect Office Pro</h2><p>Începeți documentul aici...</p>")

class Document(Base):
    __tablename__ = "documents"
    id      = Column(String, primary_key=True)
    name    = Column(String)
    content = Column(Text)
    time    = Column(String)
    browser = Column(String)
    user    = Column(String)

Base.metadata.create_all(bind=engine)
