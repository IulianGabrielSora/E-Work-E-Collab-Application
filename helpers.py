import uuid
from database import SessionLocal, EditorState, Document, User
from auth import hash_password, verify_password

# ── User helpers ──────────────────────────────────────────────────────────────

def get_user(username: str):
    db = SessionLocal()
    try:
        return db.query(User).filter(User.username == username).first()
    finally:
        db.close()

def create_user(username: str, password: str, role: str = "user"):
    db = SessionLocal()
    try:
        if db.query(User).filter(User.username == username).first():
            return None
        user = User(id=str(uuid.uuid4()), username=username,
                    password_hash=hash_password(password), role=role)
        db.add(user)
        db.commit()
        db.refresh(user)
        return user
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

def authenticate_user(username: str, password: str):
    user = get_user(username)
    if user and verify_password(password, user.password_hash):
        return user
    return None

def get_all_users() -> list:
    db = SessionLocal()
    try:
        rows = db.query(User).all()
        return [{"id": r.id, "username": r.username, "role": r.role} for r in rows]
    finally:
        db.close()

# ── Editor & Document helpers ─────────────────────────────────────────────────

def get_content() -> str:
    db = SessionLocal()
    try:
        row = db.query(EditorState).filter(EditorState.id == "singleton").first()
        if row is None:
            row = EditorState(id="singleton")
            db.add(row)
            db.commit()
            db.refresh(row)
        return row.content
    finally:
        db.close()

def set_content(content: str):
    db = SessionLocal()
    try:
        row = db.query(EditorState).filter(EditorState.id == "singleton").first()
        if row is None:
            db.add(EditorState(id="singleton", content=content))
        else:
            row.content = content
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

def get_docs() -> list:
    db = SessionLocal()
    try:
        rows = db.query(Document).order_by(Document.time.desc()).all()
        return [{"id": r.id, "name": r.name, "content": r.content,
                 "time": r.time, "browser": r.browser, "user": r.user} for r in rows]
    finally:
        db.close()

def add_doc(doc: dict):
    db = SessionLocal()
    try:
        db.add(Document(**doc))
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

def rename_doc(doc_id: str, new_name: str):
    db = SessionLocal()
    try:
        row = db.query(Document).filter(Document.id == doc_id).first()
        if row:
            row.name = new_name
            db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

def delete_doc(doc_id: str):
    db = SessionLocal()
    try:
        row = db.query(Document).filter(Document.id == doc_id).first()
        if row:
            db.delete(row)
            db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
