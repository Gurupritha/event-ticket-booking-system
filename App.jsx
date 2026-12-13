import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const money = n => `₹${Number(n).toLocaleString("en-IN")}`;
async function api(path, options = {}) {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

export default function App() {
  const [events,setEvents] = useState([]);
  const [user,setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [mode,setMode] = useState("login");
  const [form,setForm] = useState({name:"",email:"",password:""});
  const [search,setSearch] = useState("");
  const [location,setLocation] = useState("");
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const [seats,setSeats] = useState({});
  const [bookings,setBookings] = useState([]);
  const [view,setView] = useState("events");
  const [adminEvent,setAdminEvent] = useState({event_code:"",name:"",description:"",date:"",location:"",total_seats:100,price:0});

  async function loadEvents() {
    try { setEvents(await api(`/events?search=${encodeURIComponent(search)}&location=${encodeURIComponent(location)}`)); }
    catch(e) { setError(e.message); }
  }
  async function loadBookings() {
    try { setBookings(await api("/bookings/mine")); } catch(e) { setError(e.message); }
  }
  useEffect(() => { loadEvents(); }, [search,location]);
  useEffect(() => { if (user) loadBookings(); }, [user]);

  async function submitAuth(e) {
    e.preventDefault(); setError(""); setMessage("");
    try {
      if (mode === "register") {
        await api("/auth/register",{method:"POST",body:JSON.stringify(form)});
        setMessage("Registration successful. Please log in."); setMode("login");
      } else {
        const data = await api("/auth/login",{method:"POST",body:JSON.stringify({email:form.email,password:form.password})});
        localStorage.setItem("token",data.token); localStorage.setItem("user",JSON.stringify(data.user));
        setUser(data.user); setMessage(`Welcome, ${data.user.name}!`);
      }
    } catch(e) { setError(e.message); }
  }
  function logout() {
    localStorage.removeItem("token"); localStorage.removeItem("user"); setUser(null); setBookings([]); setView("events");
    setMessage("You have logged out.");
  }
  async function book(event) {
    if (!user) { setError("Please log in before booking tickets."); setView("auth"); return; }
    try {
      const count = Number(seats[event.id] || 1);
      const result = await api("/bookings",{method:"POST",body:JSON.stringify({event_id:event.id,seats:count})});
      setMessage(`Booking confirmed! Code: ${result.bookingCode}. Total: ${money(result.totalAmount)}`);
      setError(""); await loadEvents(); await loadBookings();
    } catch(e) { setError(e.message); }
  }
  async function cancelBooking(id) {
    try { const r = await api(`/bookings/${id}/cancel`,{method:"POST"}); setMessage(r.message); setError(""); await loadBookings(); await loadEvents(); }
    catch(e) { setError(e.message); }
  }
  async function createEvent(e) {
    e.preventDefault();
    try { await api("/events",{method:"POST",body:JSON.stringify(adminEvent)}); setMessage("Event created."); setAdminEvent({event_code:"",name:"",description:"",date:"",location:"",total_seats:100,price:0}); await loadEvents(); }
    catch(e) { setError(e.message); }
  }
  async function addSeats(id) {
    const amount = Number(prompt("How many seats should be added?"));
    if (!Number.isInteger(amount) || amount <= 0) return;
    try { const r = await api(`/events/${id}/seats`,{method:"POST",body:JSON.stringify({seats:amount})}); setMessage(r.message); await loadEvents(); }
    catch(e) { setError(e.message); }
  }
  const filteredCount = useMemo(() => events.length,[events]);

  return <div className="app-shell">
    <header className="nav"><a className="brand" href="#" onClick={()=>setView("events")}>Event<span>Ease</span></a>
      <nav><button className="nav-link" onClick={()=>setView("events")}>Events</button>
      {user && <button className="nav-link" onClick={()=>{setView("bookings");loadBookings();}}>My Bookings</button>}
      {user?.role === "admin" && <button className="nav-link" onClick={()=>setView("admin")}>Admin</button>}</nav>
      <div className="nav-user">{user ? <><span>{user.name}</span><button className="outline small" onClick={logout}>Logout</button></> : <button className="primary small" onClick={()=>setView("auth")}>Login / Register</button>}</div>
    </header>
    <main>
      <section className="hero"><div className="hero-copy"><p className="eyebrow">MAKE EVERY MOMENT COUNT</p><h1>Find your next<br/><span>great experience.</span></h1><p>Discover events, reserve your seats, and make memories.</p><button className="primary" onClick={()=>document.getElementById("events")?.scrollIntoView({behavior:"smooth"})}>Explore Events</button></div><div className="hero-art"><div className="ticket ticket-one">LIVE<br/>MOMENTS</div><div className="ticket ticket-two">YOUR<br/>NEXT PLAN</div><div className="hero-orb">✦</div></div></section>
    {(message || error) && <div className={error ? "alert error" : "alert"}>{error || message}<button onClick={()=>{setError("");setMessage("");}}>×</button></div>}
    {view === "auth" && <section className="auth-card"><div className="tabs"><button className={mode==="login"?"active":""} onClick={()=>setMode("login")}>Login</button><button className={mode==="register"?"active":""} onClick={()=>setMode("register")}>Register</button></div><h2>{mode==="login"?"Welcome back":"Create your account"}</h2><form onSubmit={submitAuth}>{mode==="register" && <input required placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>}<input required type="email" placeholder="Email address" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><input required minLength="8" type="password" placeholder="Password (minimum 8 characters)" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><button className="primary full">{mode==="login"?"Login":"Create account"}</button></form></section>}
    {view === "events" && <section id="events" className="events-section"><div className="section-heading"><div><p className="eyebrow">UPCOMING EXPERIENCES</p><h2>Explore events</h2><p>Choose an event and book your tickets.</p></div><span className="event-count">{filteredCount} events</span></div>
      <div className="filters"><input placeholder="Search events..." value={search} onChange={e=>setSearch(e.target.value)}/><input placeholder="Filter by city..." value={location} onChange={e=>setLocation(e.target.value)}/></div>
      <div className="event-grid">{events.map((event,i)=><article className="event-card" key={event.id}><div className={`event-banner banner-${i%6}`}><span>{event.event_code}</span><strong>{event.name}</strong><small>{event.location}</small></div><div className="event-body"><div className="event-date">{new Date(`${event.date}T00:00:00`).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</div><h3>{event.name}</h3><p>{event.description || "Join us for a memorable experience."}</p><div className="event-meta"><b>{money(event.price)}</b><span>{event.available_tickets} seats left</span></div><div className="booking-row"><input aria-label="Number of seats" type="number" min="1" max={event.available_tickets} value={seats[event.id] || 1} onChange={e=>setSeats({...seats,[event.id]:e.target.value})}/><button className="primary" disabled={event.available_tickets<1} onClick={()=>book(event)}>Book Tickets</button></div>{user?.role==="admin" && <button className="text-button" onClick={()=>addSeats(event.id)}>+ Add seats</button>}</div></article>)}</div>
      {events.length===0 && <div className="empty">No events match your search.</div>}
    </section>}
    {view === "bookings" && <section className="content-section"><p className="eyebrow">YOUR TICKETS</p><h2>My Bookings</h2>{bookings.length===0?<p>No bookings yet.</p>:<div className="booking-list">{bookings.map(b=><article className="booking-item" key={b.id}><div><h3>{b.event_name}</h3><p>{b.booking_code} · {b.date} · {b.location}</p><p>{b.seats} seat(s) · {money(b.total_amount)}</p></div><div><span className={`status ${b.status}`}>{b.status}</span>{b.status==="confirmed" && <button className="outline" onClick={()=>cancelBooking(b.id)}>Cancel booking</button>}</div></article>)}</div>}</section>}
    {view === "admin" && user?.role==="admin" && <section className="content-section"><p className="eyebrow">MANAGE YOUR EVENTS</p><h2>Admin dashboard</h2><form className="admin-form" onSubmit={createEvent}>{Object.entries(adminEvent).map(([key,value])=><label key={key}>{key.replaceAll("_"," ")}<input required={key!=="description" && key!=="event_code"} type={key==="date"?"date":(["total_seats","price"].includes(key)?"number":"text")} min={["total_seats","price"].includes(key)?0:undefined} value={value} onChange={e=>setAdminEvent({...adminEvent,[key]:e.target.value})}/></label>)}<button className="primary">Create event</button></form><p className="hint">Event editing and deletion are available through the protected API.</p></section>}
    <footer><b>EventEase</b><span>Discover. Book. Experience.</span><small>© 2026 Event Ticket Booking System</small></footer>
    </main>
  </div>;
}
