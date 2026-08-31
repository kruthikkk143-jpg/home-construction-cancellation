import React, { useEffect, useMemo, useState } from "react";

const ADMIN_USERNAME = "swamy";
const ADMIN_PASSWORD = "swamy123";

function AdminLogin({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function submit(e) {
    e.preventDefault();
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      localStorage.setItem("homeCancellationAdminLoggedIn", "true");
      onLogin();
    } else {
      setError("Invalid username or password.");
    }
  }

  return (
    <div className="login-bg min-vh-100 d-flex align-items-center justify-content-center p-3">
      <div className="card shadow-lg border-0 login-card">
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="login-icon">🔐</div>
            <h2 className="fw-bold mb-1">Admin Login</h2>
            <div className="text-muted">Home Construction Cancellation</div>
          </div>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <form onSubmit={submit}>
            <label className="form-label">Username</label>
            <input className="form-control mb-3" value={username}
              onChange={e => setUsername(e.target.value)} placeholder="Enter username" autoFocus />
            <label className="form-label">Password</label>
            <input type="password" className="form-control mb-4" value={password}
              onChange={e => setPassword(e.target.value)} placeholder="Enter password" />
            <button className="btn btn-primary w-100 py-2">Login</button>
          </form>
          <div className="small text-muted text-center mt-3">
          
          </div>
        </div>
      </div>
    </div>
  );
}

const GOOGLE_SCRIPT_URL = "PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";

const MATERIALS = {
  Cement: ["Ultratech Cement", "ACC Cement", "Ambuja Cement", "Ramco Cement", "Dalmia Cement"],
  Steel: ["8mm Steel", "10mm Steel", "12mm Steel", "16mm Steel", "20mm Steel"],
  Bricks: ["Red Brick", "Fly Ash Brick", "AAC Block"],
  Sand: ["River Sand", "M-Sand"],
  Aggregate: ["20mm Aggregate", "40mm Aggregate"],
  Plumbing: ["PVC Pipe", "CPVC Pipe", "UPVC Pipe", "Elbow", "Tee", "Tap", "Valve"],
  Electrical: ["Wire", "Switch", "Socket", "MCB", "Conduit Pipe", "DB Box"],
  Tiles: ["Floor Tile", "Wall Tile", "Granite", "Vitrified Tile"],
  Paint: ["Wall Primer", "Interior Paint", "Exterior Paint", "Putty"],
  Wood: ["Door Wood", "Frame Wood", "Plywood", "MDF"],
  Doors: ["Main Door", "Bedroom Door", "PVC Door"],
  Windows: ["Aluminium Window", "UPVC Window", "Glass"],
  Hardware: ["Nails", "Screws", "Hinges", "Locks", "Handle"],
  Sanitary: ["Wash Basin", "WC", "Shower", "Health Faucet", "Tap"],
  Transport: ["Auto", "Tractor", "Lorry", "Mini Truck"],
  Other: []
};

const CATEGORIES = Object.keys(MATERIALS);
const UNITS = ["Bags", "Kg", "Ton", "Nos", "Feet", "Meter", "Sq.Ft", "Sq.M", "Litre", "Load", "Trip", "Other"];

const emptyForm = () => ({
  date: new Date().toISOString().slice(0, 10),
  category: "",
  materialName: "",
  quantity: "",
  unit: "",
  rate: "",
  transport: ""
});

function CancellationApp({ onLogout }) {
  const [form, setForm] = useState(emptyForm());
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const suggestions = useMemo(() => {
    if (!form.category) return [];
    return MATERIALS[form.category] || [];
  }, [form.category]);

  const filteredRows = rows.filter(r =>
    Object.values(r).join(" ").toLowerCase().includes(search.toLowerCase())
  );

  const totalAmount = Number(form.quantity || 0) * Number(form.rate || 0);

  useEffect(() => {
    const cached = localStorage.getItem("homeCancellationRows");
    if (cached) setRows(JSON.parse(cached));
  }, []);

  useEffect(() => {
    localStorage.setItem("homeCancellationRows", JSON.stringify(rows));
  }, [rows]);

  function update(key, value) {
    setForm(prev => ({ ...prev, [key]: value }));
    setMessage("");
  }

  function onCategoryChange(value) {
    setForm(prev => ({ ...prev, category: value, materialName: "" }));
  }

  async function saveToGoogleSheet(payload) {
    if (GOOGLE_SCRIPT_URL.includes("PASTE_YOUR")) return { localOnly: true };
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "create", data: payload })
    });
    return await response.json();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.date || !form.category || !form.materialName || !form.quantity || !form.unit || !form.rate) {
      setMessage("Please fill Date, Category, Material Name, Quantity, Unit and Rate.");
      return;
    }

    const payload = {
      date: form.date,
      category: form.category,
      materialName: form.materialName,
      quantity: Number(form.quantity),
      unit: form.unit,
      rate: Number(form.rate),
      transport: Number(form.transport || 0),
      totalAmount
    };

    setSaving(true);
    try {
      const result = await saveToGoogleSheet(payload);
      const localRow = {
        id: Date.now(),
        ...payload,
        savedToGoogleSheet: !result.localOnly
      };
      setRows(prev => [localRow, ...prev]);
      setForm(emptyForm());
      setMessage(result.localOnly
        ? "Saved locally. Add your Google Apps Script Web App URL in src/App.jsx to save to Google Sheet."
        : "Saved successfully to Google Sheet.");
    } catch (err) {
      const localRow = { id: Date.now(), ...payload, savedToGoogleSheet: false };
      setRows(prev => [localRow, ...prev]);
      setMessage("Google Sheet save failed, so the entry was saved locally. Check your Web App URL/deployment.");
    } finally {
      setSaving(false);
    }
  }

  function deleteRow(id) {
    if (!confirm("Delete this entry?")) return;
    setRows(prev => prev.filter(r => r.id !== id));
  }

  function clearLocalHistory() {
    if (!confirm("Clear all local history? Google Sheet data will not be deleted.")) return;
    setRows([]);
    localStorage.removeItem("homeCancellationRows");
  }

  return (
    <div className="app-bg min-vh-100 py-4">
      <div className="container">
        <div className="card shadow-lg border-0">
          <div className="card-header title-header text-white">
            <h2 className="mb-1">🏠 Home Construction Cancellation</h2>
            <div className="d-flex justify-content-between align-items-center gap-2">
  <div className="small opacity-75">Vite + React + Google Sheet Database</div>
  <button className="btn btn-light btn-sm" onClick={onLogout}>🚪 Logout</button>
</div>
          </div>

          <div className="card-body p-4">
            {message && <div className="alert alert-info">{message}</div>}

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Date *</label>
                  <input type="date" className="form-control" value={form.date}
                    onChange={e => update("date", e.target.value)} />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Category *</label>
                  <select className="form-select" value={form.category}
                    onChange={e => onCategoryChange(e.target.value)}>
                    <option value="">Select Category</option>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label">Material Name *</label>
                  <input
                    className="form-control"
                    list="material-options"
                    value={form.materialName}
                    onChange={e => update("materialName", e.target.value)}
                    placeholder={form.category ? "Select or type material" : "Select category first"}
                    disabled={!form.category}
                  />
                  <datalist id="material-options">
                    {suggestions.map(m => <option value={m} key={m} />)}
                  </datalist>
                  <div className="form-text">Automatic suggestions + manual typing allowed.</div>
                </div>

                <div className="col-md-3">
                  <label className="form-label">Quantity *</label>
                  <input type="number" min="0" step="any" className="form-control"
                    value={form.quantity} onChange={e => update("quantity", e.target.value)} />
                </div>

                <div className="col-md-3">
                  <label className="form-label">Unit *</label>
                  <input className="form-control" list="unit-options"
                    value={form.unit} onChange={e => update("unit", e.target.value)}
                    placeholder="Select or type unit" />
                  <datalist id="unit-options">
                    {UNITS.map(u => <option value={u} key={u} />)}
                  </datalist>
                </div>

                <div className="col-md-3">
                  <label className="form-label">Rate *</label>
                  <input type="number" min="0" step="any" className="form-control"
                    value={form.rate} onChange={e => update("rate", e.target.value)} />
                </div>

                <div className="col-md-3">
                  <label className="form-label">Transport</label>
                  <input type="number" min="0" step="any" className="form-control"
                    value={form.transport} onChange={e => update("transport", e.target.value)} />
                </div>

                <div className="col-12">
                  <div className="total-box">
                    <span>Total Amount</span>
                    <strong>₹ {totalAmount.toFixed(2)}</strong>
                  </div>
                </div>

                <div className="col-12 d-flex gap-2">
                  <button className="btn btn-primary px-4" disabled={saving}>
                    {saving ? "Saving..." : "💾 Save Cancellation"}
                  </button>
                  <button type="button" className="btn btn-secondary"
                    onClick={() => { setForm(emptyForm()); setMessage(""); }}>
                    Reset
                  </button>
                </div>
              </div>
            </form>

            <hr className="my-4" />

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h4 className="mb-0">📋 Cancellation History</h4>
              <div className="d-flex gap-2">
                <input className="form-control" placeholder="Search..."
                  value={search} onChange={e => setSearch(e.target.value)} />
                <button className="btn btn-outline-danger text-nowrap" onClick={clearLocalHistory}>
                  Clear Local
                </button>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-bordered table-hover align-middle">
                <thead>
                  <tr>
                    <th>Date</th><th>Category</th><th>Material Name</th><th>Qty</th>
                    <th>Unit</th><th>Rate</th><th>Transport</th><th>Total</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.length === 0 ? (
                    <tr><td colSpan="9" className="text-center text-muted py-4">No cancellation entries</td></tr>
                  ) : filteredRows.map(r => (
                    <tr key={r.id}>
                      <td>{r.date}</td><td>{r.category}</td><td>{r.materialName}</td>
                      <td>{r.quantity}</td><td>{r.unit}</td><td>₹ {Number(r.rate).toFixed(2)}</td>
                      <td>₹ {Number(r.transport).toFixed(2)}</td><td>₹ {Number(r.totalAmount).toFixed(2)}</td>
                      <td><button className="btn btn-sm btn-outline-danger" onClick={() => deleteRow(r.id)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [loggedIn, setLoggedIn] = useState(
    localStorage.getItem("homeCancellationAdminLoggedIn") === "true"
  );

  function logout() {
    localStorage.removeItem("homeCancellationAdminLoggedIn");
    setLoggedIn(false);
  }

  if (!loggedIn) return <AdminLogin onLogin={() => setLoggedIn(true)} />;
  return <CancellationApp onLogout={logout} />;
}

export default App;