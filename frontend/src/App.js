import React, { useState, useEffect, useRef } from 'react';

const API = "http://127.0.0.1:8000";

// ── Pagina de Login / Register ────────────────────────────────────────────────
function AuthPage({ onLogin }) {
  const [tab, setTab]           = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState("");
  const [loading, setLoading]   = useState(false);

  const switchTab = (t) => { setTab(t); setError(""); setSuccess(""); setShowPass(false); };

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      const res  = await fetch(`${API}/${tab}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail); return; }

      if (tab === "register") {
        setSuccess(`Contul "${data.username}" a fost creat cu succes! Te poți autentifica acum.`);
        setUsername("");
        setPassword("");
        setTab("login");
      } else {
        onLogin(data.token, data.username, data.role);
      }
    } catch {
      setError("Nu s-a putut conecta la server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-primary bg-opacity-10">
      <div className="card shadow-lg" style={{ width: 380 }}>
        <div className="card-header bg-primary text-white text-center py-3">
          <h5 className="mb-0 fw-bold">🚀 E-Collab Office Pro</h5>
        </div>
        <div className="card-body p-4">
          <ul className="nav nav-tabs mb-4">
            <li className="nav-item w-50 text-center">
              <button className={`nav-link w-100 ${tab === "login" ? "active fw-bold" : ""}`} onClick={() => switchTab("login")}>
                Autentificare
              </button>
            </li>
            <li className="nav-item w-50 text-center">
              <button className={`nav-link w-100 ${tab === "register" ? "active fw-bold" : ""}`} onClick={() => switchTab("register")}>
                Cont nou
              </button>
            </li>
          </ul>

          {success && <div className="alert alert-success py-2 small">{success}</div>}

          <form onSubmit={submit}>
            <div className="mb-3">
              <label className="form-label fw-bold small">Username</label>
              <input className="form-control" value={username} onChange={e => setUsername(e.target.value)} required autoFocus />
            </div>
            <div className="mb-3">
              <label className="form-label fw-bold small">Parolă</label>
              <div className="input-group">
                <input type={showPass ? "text" : "password"} className="form-control" value={password} onChange={e => setPassword(e.target.value)} required />
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowPass(p => !p)} title={showPass ? "Ascunde parola" : "Arată parola"}>
                  {showPass ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7 7 0 0 0-2.79.588l.77.771A6 6 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755q-.247.248-.517.486z"/>
                      <path d="M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829"/>
                      <path d="M3.35 5.47q-.27.24-.518.487A13 13 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7 7 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709z"/>
                      <path fillRule="evenodd" d="M13.646 14.354l-12-12 .708-.708 12 12z"/>
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
                      <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>
            {error && <div className="alert alert-danger py-2 small">{error}</div>}
            <button type="submit" className="btn btn-primary w-100 fw-bold" disabled={loading}>
              {loading ? "Se procesează..." : tab === "login" ? "Intră în cont" : "Creează cont"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ── Editor principal ──────────────────────────────────────────────────────────
function Editor({ token, username, role, onLogout }) {
  const [docs, setDocs]               = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [theme, setTheme]             = useState("light");
  const [selectedImgId, setSelectedImgId] = useState(null);
  const [imgSize, setImgSize]         = useState({ width: "", height: "" });
  const [tableSize, setTableSize]     = useState({ rows: 3, cols: 3 });

  const socket       = useRef(null);
  const editorRef    = useRef(null);
  const fileInputRef = useRef(null);
  const syncTimeout  = useRef(null);
  const isFirstSync  = useRef(true);

  const colors = ["#000000","#FF0000","#008000","#0000FF","#FFFF00","#FFA500","#800080","#FFC0CB","#00FFFF","#FFFFFF"];

  const getBrowserName = () => {
    const ua = navigator.userAgent;
    if (ua.includes("Edg/"))                        return "Microsoft Edge";
    if (ua.includes("Chrome"))                      return "Google Chrome";
    if (ua.includes("Firefox"))                     return "Mozilla Firefox";
    if (ua.includes("Safari") && !ua.includes("Chrome")) return "Safari";
    return "Web Browser";
  };

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    socket.current = new WebSocket(`ws://127.0.0.1:8000/ws?token=${token}`);

    socket.current.onclose = (e) => {
      if (e.code === 4001) onLogout();
    };

    isFirstSync.current = true;

    socket.current.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === "sync") {
        setDocs(msg.docs);
        setOnlineUsers(msg.online || []);
        // La primul sync (login) editorul pornește gol.
        // Sincronizăm conținutul doar de la al doilea sync încoace (edits de la alți useri).
        if (!isFirstSync.current && document.activeElement !== editorRef.current) {
          editorRef.current.innerHTML = msg.content;
        }
        isFirstSync.current = false;
      } else if (msg.type === "online") {
        setOnlineUsers(msg.online || []);
      }
    };

    return () => { if (socket.current) socket.current.close(); };
  }, [token, theme, onLogout]);

  const onInput = () => {
    if (socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify({ type: "edit", content: editorRef.current.innerHTML }));
    }
  };

  const format = (cmd, val = null) => {
    editorRef.current.focus();
    document.execCommand(cmd, false, val);
    onInput();
  };

  const changeFontSize = (px) => {
    format('fontSize', "7");
    const fontEls = editorRef.current.getElementsByTagName("font");
    for (let i = 0; i < fontEls.length; i++) {
      if (fontEls[i].size === "7") {
        fontEls[i].removeAttribute("size");
        fontEls[i].style.fontSize = px + "px";
      }
    }
    onInput();
  };

  const insertTable = () => {
    let table = `<table style="width:100%;border:1px solid #ddd;border-collapse:collapse;margin:10px 0">`;
    for (let i = 0; i < tableSize.rows; i++) {
      table += "<tr>";
      for (let j = 0; j < tableSize.cols; j++)
        table += `<td style="border:1px solid #ddd;padding:8px">-</td>`;
      table += "</tr>";
    }
    table += "</table><p><br></p>";
    format('insertHTML', table);
  };

  const handleEditorClick = (e) => {
    if (e.target.tagName === 'IMG') {
      const img = e.target;
      if (!img.id) img.id = "img-" + Date.now();
      document.querySelectorAll('.img-selected').forEach(el => el.classList.remove('img-selected'));
      img.classList.add('img-selected');
      setSelectedImgId(img.id);
      setImgSize({ width: parseInt(img.style.width) || img.clientWidth, height: parseInt(img.style.height) || img.clientHeight });
    } else {
      setSelectedImgId(null);
      document.querySelectorAll('.img-selected').forEach(el => el.classList.remove('img-selected'));
    }
  };

  const onSizeChange = (dim, value) => {
    setImgSize(prev => ({ ...prev, [dim]: value }));
    const img = document.getElementById(selectedImgId);
    if (img && value > 0) {
      img.style[dim] = value + "px";
      img.setAttribute(dim, value);
      clearTimeout(syncTimeout.current);
      syncTimeout.current = setTimeout(onInput, 500);
    }
  };

  const loadVersion   = (content) => { if (editorRef.current && content) { editorRef.current.innerHTML = content; onInput(); } };

  const handleSave = () => {
    if (socket.current?.readyState === WebSocket.OPEN)
      socket.current.send(JSON.stringify({ type: "save", browser: getBrowserName(), username }));
  };

  const handleNewDocument = () => {
    const hasContent = editorRef.current.innerText.trim().length > 0 || editorRef.current.innerHTML.includes("<img");
    if (hasContent && window.confirm("Documentul are conținut nesalvat. Vrei să îl salvezi?")) handleSave();
    editorRef.current.innerHTML = "";
    onInput();
  };

  const handleDelete = (doc) => {
    if (role !== "admin" && doc.user !== username) return;
    if (window.confirm("Ștergi această versiune?"))
      socket.current.send(JSON.stringify({ type: "delete", id: doc.id }));
  };

  return (
    <div className="app-container d-flex flex-column vh-100">
      {/* NAVBAR */}
      <nav className="navbar navbar-dark bg-primary px-3 shadow" style={{height: '56px', flexShrink: 0, zIndex: 1100}}>
        <div className="d-flex align-items-center gap-3">
          <span className="navbar-brand fw-bold">🚀 E-Collab Office Pro</span>
          <button className="btn btn-sm btn-outline-light fw-bold" onClick={handleNewDocument}>📄 DOC NOU</button>
        </div>
        <div className="d-flex gap-2 align-items-center">
          {/* Useri online */}
          <div className="d-flex gap-1 align-items-center me-2">
            <span className="badge bg-success rounded-pill" title="Utilizatori online">
              🟢 {onlineUsers.length}
            </span>
            <span className="text-white small opacity-75">{onlineUsers.join(", ")}</span>
          </div>
          {/* User curent + rol */}
          <span className="text-white small me-1">
            👤 <strong>{username}</strong>
            {role === "admin" && <span className="badge bg-warning text-dark ms-1">Admin</span>}
          </span>
          <button className="btn btn-sm btn-light border" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
          <button className="btn btn-sm btn-warning fw-bold shadow-sm" onClick={handleSave}>💾 SALVEAZĂ</button>
          <button className="btn btn-sm btn-outline-light" onClick={onLogout}>Ieșire</button>
        </div>
      </nav>

      <div className="d-flex flex-grow-1 overflow-hidden">
        {/* SIDEBAR */}
        <div className="bg-dark text-white p-3 sidebar-fixed border-end shadow" style={{width: '260px', overflowY: 'auto', flexShrink: 0}}>
          <h6 className="small fw-bold opacity-50 mb-3 border-bottom pb-2">ISTORIC SALVĂRI</h6>
          {docs.filter(d => role === "admin" || d.user === username).length === 0 && (
            <p className="small opacity-50 text-center mt-3">Nicio versiune salvată.</p>
          )}
          {docs.filter(d => role === "admin" || d.user === username).map(d => (
            <div key={d.id} className="p-2 mb-3 bg-secondary bg-opacity-25 rounded border border-secondary shadow-sm">
              <div className="d-flex justify-content-between align-items-start">
                <div className="small fw-bold text-info cursor-pointer text-truncate"
                  style={{maxWidth: '150px', textDecoration: 'underline'}} onClick={() => loadVersion(d.content)}>
                  {d.name}
                </div>
                <div className="d-flex gap-1">
                  {(role === "admin" || d.user === username) && <>
                    <button className="btn btn-dark btn-xs p-0 px-1 border-secondary"
                      onClick={() => socket.current.send(JSON.stringify({ type: "rename", id: d.id, new_name: prompt("Nume nou:", d.name) }))}>✏️</button>
                    <button className="btn btn-dark btn-xs p-0 px-1 text-danger border-secondary"
                      onClick={() => handleDelete(d)}>🗑️</button>
                  </>}
                </div>
              </div>
              <div className="mt-2 pt-1 border-top border-secondary border-opacity-50" style={{fontSize: '10px', opacity: 0.8}}>
                <div className="mb-1 text-light">📅 {d.time}</div>
                <div className="text-warning">🌐 {d.browser}</div>
                <div className="text-info">👤 {d.user}</div>
              </div>
            </div>
          ))}
        </div>

        {/* EDITOR + TOOLBAR */}
        <div className="col d-flex flex-column bg-light overflow-hidden position-relative">
          {/* TOOLBAR */}
          <div className="p-2 bg-white border-bottom d-flex gap-2 align-items-center shadow-sm flex-wrap" style={{zIndex: 1000}}>
            <div className="btn-group border rounded shadow-sm">
              <button className="btn btn-light btn-sm fw-bold" onMouseDown={e => {e.preventDefault(); format('bold')}}>B</button>
              <button className="btn btn-light btn-sm fst-italic" onMouseDown={e => {e.preventDefault(); format('italic')}}>I</button>
              <button className="btn btn-light btn-sm text-decoration-underline" onMouseDown={e => {e.preventDefault(); format('underline')}}>U</button>
            </div>

            <div className="dropdown">
              <button className="btn btn-light btn-sm border dropdown-toggle" type="button" data-bs-toggle="dropdown">≡ Aliniere</button>
              <div className="dropdown-menu p-1 shadow">
                <button className="dropdown-item small" onMouseDown={e => {e.preventDefault(); format('justifyLeft')}}>⬅️ Stânga</button>
                <button className="dropdown-item small" onMouseDown={e => {e.preventDefault(); format('justifyCenter')}}>↔️ Centru</button>
                <button className="dropdown-item small" onMouseDown={e => {e.preventDefault(); format('justifyRight')}}>➡️ Dreapta</button>
                <button className="dropdown-item small" onMouseDown={e => {e.preventDefault(); format('justifyFull')}}>≡ Justify</button>
              </div>
            </div>

            <div className="d-flex gap-1 border-end pe-2">
              <select className="form-select form-select-sm" style={{width: '95px'}} onChange={e => format('fontName', e.target.value)}>
                <option value="Arial">Arial</option>
                <option value="Georgia">Georgia</option>
                <option value="Courier New">Courier</option>
                <option value="Times New Roman">Times</option>
              </select>
              <select className="form-select form-select-sm" style={{width: '75px'}} onChange={e => changeFontSize(e.target.value)}>
                {[12,14,16,20,24,32,48].map(s => <option key={s} value={s}>{s}px</option>)}
              </select>
            </div>

            <div className="dropdown">
              <button className="btn btn-light btn-sm border dropdown-toggle" type="button" data-bs-toggle="dropdown">🎨 Culoare</button>
              <div className="dropdown-menu p-2 shadow" style={{minWidth: '160px'}}>
                <div className="d-flex flex-wrap gap-1">
                  {colors.map(c => <div key={c} style={{backgroundColor: c, width: '20px', height: '20px', cursor: 'pointer', border: '1px solid #ccc', borderRadius: '3px'}} onMouseDown={e => {e.preventDefault(); format('foreColor', c)}} />)}
                </div>
              </div>
            </div>

            <div className="dropdown">
              <button className="btn btn-light btn-sm border dropdown-toggle" type="button" data-bs-toggle="dropdown">🖍️ Marker</button>
              <div className="dropdown-menu p-2 shadow" style={{minWidth: '160px'}}>
                <div className="d-flex flex-wrap gap-1">
                  {colors.map(c => <div key={c} style={{backgroundColor: c, width: '20px', height: '20px', cursor: 'pointer', border: '1px solid #ccc', borderRadius: '3px'}} onMouseDown={e => {e.preventDefault(); format('hiliteColor', c)}} />)}
                </div>
              </div>
            </div>

            <div className="dropdown">
              <button className="btn btn-light btn-sm border dropdown-toggle" type="button" data-bs-toggle="dropdown">📊 Tabel</button>
              <div className="dropdown-menu p-3 shadow" style={{width: '200px'}}>
                <div className="d-flex gap-2 mb-2">
                  <input type="number" className="form-control form-control-sm" placeholder="R" value={tableSize.rows} onChange={e => setTableSize({...tableSize, rows: e.target.value})} />
                  <input type="number" className="form-control form-control-sm" placeholder="C" value={tableSize.cols} onChange={e => setTableSize({...tableSize, cols: e.target.value})} />
                </div>
                <button className="btn btn-primary btn-sm w-100" onMouseDown={e => {e.preventDefault(); insertTable()}}>Inserează</button>
              </div>
            </div>

            <button className="btn btn-light btn-sm border" onMouseDown={e => {e.preventDefault(); fileInputRef.current.click()}}>🖼️ Foto</button>
            <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={e => {
              const reader = new FileReader();
              reader.onload = f => format('insertImage', f.target.result);
              reader.readAsDataURL(e.target.files[0]);
            }} />
          </div>

          {/* EDITOR */}
          <div className="flex-grow-1 overflow-auto bg-secondary bg-opacity-10 py-4 shadow-inner">
            <div ref={editorRef} contentEditable={true} onInput={onInput} onClick={handleEditorClick}
              className="editor-paper mx-auto p-5 shadow bg-white"
              style={{maxWidth: '800px', minHeight: '1056px', outline: 'none'}} />
          </div>
        </div>

        {/* PANOU IMAGINE */}
        {selectedImgId && (
          <div className="bg-white shadow-lg border-start p-3 position-absolute end-0 shadow"
            style={{top: '100px', width: '220px', zIndex: 2000, borderRadius: '8px 0 0 8px'}}>
            <h6 className="fw-bold mb-3 border-bottom pb-2 small text-primary text-uppercase">📐 Proprietăți Foto</h6>
            <label className="small fw-bold">Width (px):</label>
            <input type="number" className="form-control form-control-sm mb-2" value={imgSize.width} onChange={e => onSizeChange('width', e.target.value)} />
            <label className="small fw-bold">Height (px):</label>
            <input type="number" className="form-control form-control-sm mb-2" value={imgSize.height} onChange={e => onSizeChange('height', e.target.value)} />
            <div className="d-grid gap-2 mt-3">
              <button className="btn btn-danger btn-sm" onClick={() => { document.getElementById(selectedImgId).remove(); setSelectedImgId(null); onInput(); }}>Șterge</button>
              <button className="btn btn-primary btn-sm fw-bold" onClick={() => { onInput(); setSelectedImgId(null); document.querySelectorAll('.img-selected').forEach(el => el.classList.remove('img-selected')); }}>✅ GATA</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── App root ──────────────────────────────────────────────────────────────────
function App() {
  const [token,    setToken]    = useState(null);
  const [username, setUsername] = useState("");
  const [role,     setRole]     = useState("user");

  const handleLogin = (t, u, r) => { setToken(t); setUsername(u); setRole(r); };

  const handleLogout = () => {
    setToken(null);
    setUsername("");
    setRole("user");
  };

  if (!token) return <AuthPage onLogin={handleLogin} />;
  return <Editor token={token} username={username} role={role} onLogout={handleLogout} />;
}

export default App;
