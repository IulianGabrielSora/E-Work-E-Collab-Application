from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from helpers import (get_content, set_content, get_docs, add_doc, rename_doc,
                     delete_doc, create_user, authenticate_user, get_all_users)
from auth import create_token, decode_token
import datetime, uuid

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Creează contul admin la pornire dacă nu există
# create_user("admin", "admin123", role="admin")

# ── Scheme Pydantic ───────────────────────────────────────────────────────────

class AuthRequest(BaseModel):
    username: str
    password: str

# ── Endpoint-uri autentificare ────────────────────────────────────────────────

@app.post("/register")
def register(body: AuthRequest):
    user = create_user(body.username, body.password)
    if user is None:
        raise HTTPException(status_code=400, detail="Username-ul există deja.")
    token = create_token(user.username, user.role)
    return {"token": token, "username": user.username, "role": user.role}

@app.post("/login")
def login(body: AuthRequest):
    user = authenticate_user(body.username, body.password)
    if user is None:
        raise HTTPException(status_code=401, detail="Username sau parolă greșite.")
    token = create_token(user.username, user.role)
    return {"token": token, "username": user.username, "role": user.role}

@app.get("/users")
def list_users(token: str):
    payload = decode_token(token)
    if not payload or payload.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Acces permis doar adminilor.")
    return get_all_users()

# ── WebSocket ─────────────────────────────────────────────────────────────────

class ConnectionManager:
    def __init__(self):
        self.active_connections = []  # list of (WebSocket, username)

    async def connect(self, ws: WebSocket, username: str):
        await ws.accept()
        self.active_connections.append((ws, username))

    def disconnect(self, ws: WebSocket):
        self.active_connections = [(c, u) for c, u in self.active_connections if c != ws]

    def online_users(self):
        return list({u for _, u in self.active_connections})

    async def broadcast(self, data: dict):
        dead = []
        for conn, u in self.active_connections:
            try:
                await conn.send_json(data)
            except:
                dead.append(conn)
        for conn in dead:
            self.disconnect(conn)

manager = ConnectionManager()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, token: str = Query(...)):
    payload = decode_token(token)
    if not payload:
        await websocket.close(code=4001)
        return

    username = payload["sub"]
    role     = payload.get("role", "user")

    await manager.connect(websocket, username)
    await websocket.send_json({
        "type":    "sync",
        "content": get_content(),
        "docs":    get_docs(),
        "online":  manager.online_users(),
        "role":    role,
    })
    await manager.broadcast({"type": "online", "online": manager.online_users()})

    try:
        while True:
            data = await websocket.receive_json()

            try:
                if data["type"] == "edit":
                    set_content(data["content"])

                elif data["type"] == "save":
                    docs = get_docs()
                    new_doc = {
                        "id":      str(uuid.uuid4())[:6],
                        "name":    f"Versiune {len(docs) + 1}",
                        "content": get_content(),
                        "time":    datetime.datetime.now().strftime("%d/%m/%Y %H:%M:%S"),
                        "browser": data.get("browser", "Unknown"),
                        "user":    username,
                    }
                    add_doc(new_doc)
                    await manager.broadcast({"type": "sync", "content": get_content(), "docs": get_docs(), "online": manager.online_users()})
                    continue

                elif data["type"] == "rename":
                    rename_doc(data["id"], data["new_name"])

                elif data["type"] == "delete":
                    docs = get_docs()
                    target = next((d for d in docs if d["id"] == data["id"]), None)
                    if target and (role == "admin" or target["user"] == username):
                        delete_doc(data["id"])

                await manager.broadcast({"type": "sync", "content": get_content(), "docs": get_docs(), "online": manager.online_users()})

            except Exception as e:
                await websocket.send_json({"type": "error", "message": str(e)})

    except WebSocketDisconnect:
        manager.disconnect(websocket)
        await manager.broadcast({"type": "online", "online": manager.online_users()})
