import React, { useState, useEffect } from "react";

/* ================== CONFIGURATION API ================== */
const VOL_API = "http://13.48.130.168:5000/volunteers";
const EVENT_API = "http://20.211.147.91:5001/events";
const ASSIGN_API = "https://assignment-service-602590948476.europe-west1.run.app/assignments";

function App() {
  const [page, setPage] = useState("home");
  
  // États pour les données
  const [volunteers, setVolunteers] = useState([]);
  const [events, setEvents] = useState([]);
  const [assignments, setAssignments] = useState([]);

  // États pour les formulaires
  const [volForm, setVolForm] = useState({ 
    first_name: "", 
    last_name: "", 
    email: "", 
    phone: "", 
    status: "ACTIVE",
    cv: null 
  });
  const [eventForm, setEventForm] = useState({ name: "", stadium: "", start_date: "" });
  const [assignForm, setAssignForm] = useState({ volunteer_id: "", event_id: "" });

  useEffect(() => {
    if (page === "volunteers") loadVolunteers();
    if (page === "events") loadEvents();
    if (page === "assignments") loadDataAssign();
  }, [page]);

  /* ============ LOGIQUE VOLONTAIRES ============ */
  const loadVolunteers = async () => {
    try {
      const res = await fetch(VOL_API);
      setVolunteers(await res.json());
    } catch (err) { console.error("Erreur vol:", err); }
  };

  const createVolunteer = async () => {
    if (!volForm.first_name || !volForm.last_name || !volForm.email) {
      alert("Champs requis !");
      return;
    }
    // Utilisation de FormData pour inclure le fichier CV si présent
    const fd = new FormData();
    Object.keys(volForm).forEach(k => {
      if(volForm[k] !== null) fd.append(k, volForm[k]);
    });

    await fetch(VOL_API, { method: "POST", body: fd });
    setVolForm({ first_name: "", last_name: "", email: "", phone: "", status: "ACTIVE", cv: null });
    loadVolunteers();
  };

  const deleteVolunteer = async (id) => {
    if (!window.confirm("Supprimer ce volontaire ?")) return;
    await fetch(`${VOL_API}/${id}`, { method: "DELETE" });
    loadVolunteers();
  };

  /* ============ LOGIQUE ÉVÉNEMENTS ============ */
  const loadEvents = async () => {
    try {
      const res = await fetch(EVENT_API);
      setEvents(await res.json());
    } catch (err) { console.error("Erreur events:", err); }
  };

  const createEvent = async () => {
    if (!eventForm.name || !eventForm.stadium) {
      alert("Veuillez remplir les infos du match");
      return;
    }
    await fetch(EVENT_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventForm)
    });
    setEventForm({ name: "", stadium: "", start_date: "" });
    loadEvents();
  };

  const deleteEvent = async (id) => {
    if (!window.confirm("Supprimer l'événement ?")) return;
    await fetch(`${EVENT_API}/${id}`, { method: "DELETE" });
    loadEvents();
  };

  /* ============ LOGIQUE AFFECTATIONS ============ */
  const loadDataAssign = async () => {
    try {
      const [vRes, eRes] = await Promise.all([fetch(VOL_API), fetch(EVENT_API)]);
      setVolunteers(await vRes.json());
      setEvents(await eRes.json());
      loadAssignments();
    } catch (err) { console.error("Erreur data assign:", err); }
  };

  const loadAssignments = async () => {
    const res = await fetch(ASSIGN_API);
    setAssignments(await res.json());
  };

  const createAssignment = async () => {
    if (!assignForm.volunteer_id || !assignForm.event_id) {
      alert("Sélectionnez un volontaire et un match");
      return;
    }
    await fetch(ASSIGN_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(assignForm)
    });
    setAssignForm({ volunteer_id: "", event_id: "" });
    loadAssignments();
  };

  const deleteAssignment = async (id) => {
    if (!window.confirm("Annuler l'affectation ?")) return;
    await fetch(`${ASSIGN_API}/${id}`, { method: "DELETE" });
    loadAssignments();
  };

  return (
    <div className="app-container">
      <div className="app-bg-overlay"></div>

      {/* --- VUE ACCUEIL (HERO) --- */}
      {page === "home" && (
        <div className="hero-view fade-in">
          <div className="hero-image-container">
            <img 
              src="https://www.moroccoworldnews.com/wp-content/uploads/2024/11/afcon-2025-in-morocco-caf-agrees-for-continental-tournament-to-take-place-in-july-august.jpeg" 
              alt="CAN MAROC 2025" 
              className="hero-img" 
            />
            <div className="hero-gradient"></div>
          </div>

          <div className="hero-content">
            <div className="morocco-badge">MAROC 2025</div>
            <h1 className="title-main"><span>PORTAIL</span> VOLONTAIRES</h1>
            <p className="hero-desc">
              Participez à l'histoire du football africain. Gérez, organisez et brillez
              pour la Coupe d'Afrique des Nations au Royaume du Maroc.
            </p>

            <div className="hero-actions">
              <button className="btn-royal" onClick={() => setPage("volunteers")}>
                <span className="btn-icon">👥</span> Gérer les Talents
              </button>
              <button className="btn-royal green" onClick={() => setPage("events")}>
                <span className="btn-icon">🏟️</span> Planifier les Matchs
              </button>
              <button className="btn-royal gold" onClick={() => setPage("assignments")}>
                <span className="btn-icon">✨</span> Affectations
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- VUE DASHBOARD (ADMIN) --- */}
      {page !== "home" && (
        <div className="dashboard-layout fade-in">
          <aside className="sidebar">
            <div className="sidebar-logo" onClick={() => setPage("home")}>
              🇲🇦 <span className="gold-text">CAN 2025</span>
            </div>
            <nav className="nav-menu">
              <button className={page === "volunteers" ? "active" : ""} onClick={() => setPage("volunteers")}>Volontaires</button>
              <button className={page === "events" ? "active" : ""} onClick={() => setPage("events")}>Événements</button>
              <button className={page === "assignments" ? "active" : ""} onClick={() => setPage("assignments")}>Affectations</button>
            </nav>
            <button className="btn-exit" onClick={() => setPage("home")}>Retour Accueil</button>
          </aside>

          <main className="main-content">
            <header className="page-header">
              <h2>{page.toUpperCase()} <span className="gold-text">ADMIN</span></h2>
            </header>

            {/* SECTION VOLONTAIRES */}
            {page === "volunteers" && (
              <div className="section-card">
                <div className="form-grid">
                  <input placeholder="Prénom" value={volForm.first_name} onChange={e=>setVolForm({...volForm, first_name:e.target.value})}/>
                  <input placeholder="Nom" value={volForm.last_name} onChange={e=>setVolForm({...volForm, last_name:e.target.value})}/>
                  <input placeholder="Email" value={volForm.email} onChange={e=>setVolForm({...volForm, email:e.target.value})}/>
                  <input placeholder="Téléphone" value={volForm.phone} onChange={e=>setVolForm({...volForm, phone:e.target.value})}/>
                  <input type="file" className="file-input" onChange={e=>setVolForm({...volForm, cv:e.target.files[0]})}/>
                  <select value={volForm.status} onChange={e=>setVolForm({...volForm, status:e.target.value})}>
                    <option value="ACTIVE">STATUT : ACTIF</option>
                    <option value="ASSIGNED">STATUT : ASSIGNÉ</option>
                  </select>
                  <button className="btn-submit" onClick={createVolunteer}>Enregistrer</button>
                </div>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr><th>Volontaire</th><th>Email</th><th>CV</th><th>Statut</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {volunteers.map(v => (
                        <tr key={v.id}>
                          <td><strong>{v.first_name} {v.last_name}</strong></td>
                          <td>{v.email}</td>
                          <td>{v.cv_url ? <a href={v.cv_url} target="_blank" className="cv-link">📄 CV</a> : "—"}</td>
                          <td><span className={`pill ${v.status}`}>{v.status}</span></td>
                          <td><button className="btn-del" onClick={() => deleteVolunteer(v.id)}>Effacer</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION ÉVÉNEMENTS */}
            {page === "events" && (
               <div className="section-card">
                  <div className="form-grid">
                    <input placeholder="Nom de l'événement" value={eventForm.name} onChange={e=>setEventForm({...eventForm, name:e.target.value})}/>
                    <input placeholder="Stade" value={eventForm.stadium} onChange={e=>setEventForm({...eventForm, stadium:e.target.value})}/>
                    <input type="datetime-local" value={eventForm.start_date} onChange={e=>setEventForm({...eventForm, start_date:e.target.value})}/>
                    <button className="btn-submit green" onClick={createEvent}>Créer Match</button>
                  </div>
                  <div className="table-container">
                    <table>
                      <thead><tr><th>Match</th><th>Stade</th><th>Date</th><th>Action</th></tr></thead>
                      <tbody>
                        {events.map(ev => (
                          <tr key={ev.id}>
                            <td><strong>{ev.name}</strong></td>
                            <td>{ev.stadium}</td>
                            <td>{new Date(ev.start_date).toLocaleString()}</td>
                            <td><button className="btn-del" onClick={() => deleteEvent(ev.id)}>Retirer</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
               </div>
            )}

            {/* SECTION AFFECTATIONS */}
            {page === "assignments" && (
               <div className="section-card">
                  <div className="form-grid">
                    <select value={assignForm.volunteer_id} onChange={e=>setAssignForm({...assignForm, volunteer_id:e.target.value})}>
                      <option value="">Sélectionner Volontaire</option>
                      {volunteers.map(v => <option key={v.id} value={v.id}>{v.first_name} {v.last_name}</option>)}
                    </select>
                    <select value={assignForm.event_id} onChange={e=>setAssignForm({...assignForm, event_id:e.target.value})}>
                      <option value="">Sélectionner Événement</option>
                      {events.map(ev => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
                    </select>
                    <button className="btn-submit gold" onClick={createAssignment}>Affecter</button>
                  </div>
                  <div className="table-container">
                    <table>
                      <thead><tr><th>Volontaire</th><th>Événement</th><th>Action</th></tr></thead>
                      <tbody>
                        {assignments.map(a => (
                          <tr key={a.id}>
                            <td>{a.volunteer?.first_name} {a.volunteer?.last_name}</td>
                            <td>{a.event?.name}</td>
                            <td><button className="btn-del" onClick={() => deleteAssignment(a.id)}>Annuler</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
               </div>
            )}
          </main>
        </div>
      )}

      {/* --- STYLES CSS --- */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;700;800&display=swap');

        :root {
          --royal-red: #C1272D;
          --emerald-green: #006233;
          --morocco-gold: #C6A04D;
          --dark-night: #0a0a0c;
          --glass-white: rgba(255, 255, 255, 0.05);
        }

        * { margin:0; padding:0; box-sizing:border-box; font-family: 'Plus Jakarta Sans', sans-serif; }
        body { background: var(--dark-night); color: white; overflow-x: hidden; }

        .app-bg-overlay {
          position: fixed; top:0; left:0; width:100%; height:100%;
          background: radial-gradient(circle at top right, rgba(193, 39, 45, 0.15), transparent),
                      radial-gradient(circle at bottom left, rgba(0, 98, 51, 0.15), transparent);
          z-index: -1;
        }

        /* --- HERO VIEW --- */
        .hero-view { height: 100vh; position: relative; display: flex; align-items: center; justify-content: center; text-align: center; }
        .hero-image-container { position: absolute; top:0; left:0; width:100%; height:100%; z-index:-1; overflow:hidden; }
        .hero-img { width:100%; height:100%; object-fit: cover; filter: brightness(0.5); transform: scale(1.05); transition: 10s; }
        .hero-view:hover .hero-img { transform: scale(1.1); }
        .hero-gradient { position: absolute; bottom:0; left:0; width:100%; height:80%; background: linear-gradient(to top, var(--dark-night), transparent); }

        .morocco-badge {
          display: inline-block; padding: 6px 16px; border: 1px solid var(--morocco-gold);
          color: var(--morocco-gold); border-radius: 50px; font-weight: 700; letter-spacing: 2px;
          margin-bottom: 20px; font-size: 0.8rem; background: rgba(0,0,0,0.4);
        }

        .title-main { font-size: 5rem; font-weight: 800; letter-spacing: -2px; line-height: 1; margin-bottom: 20px; }
        .title-main span { color: var(--royal-red); text-shadow: 0 0 30px rgba(193, 39, 45, 0.4); }
        .hero-desc { max-width: 600px; color: #ccc; font-size: 1.1rem; line-height: 1.6; margin-bottom: 40px; margin-inline: auto; }

        /* --- BUTTONS --- */
        .hero-actions { display: flex; gap: 20px; justify-content: center; flex-wrap: wrap; }
        .btn-royal {
          background: linear-gradient(135deg, var(--royal-red), #8e1b1f);
          color: white; border: none; padding: 18px 32px; border-radius: 16px;
          font-weight: 700; cursor: pointer; transition: all 0.3s ease;
          display: flex; align-items: center; gap: 10px; font-size: 1rem;
          box-shadow: 0 10px 20px rgba(193, 39, 45, 0.3);
        }
        .btn-royal.green { background: linear-gradient(135deg, var(--emerald-green), #004222); box-shadow: 0 10px 20px rgba(0, 98, 51, 0.3); }
        .btn-royal.gold { background: linear-gradient(135deg, var(--morocco-gold), #8e6f31); color: black; box-shadow: 0 10px 20px rgba(198, 160, 77, 0.3); }
        .btn-royal:hover { transform: translateY(-5px); filter: brightness(1.2); }

        /* --- DASHBOARD LAYOUT --- */
        .dashboard-layout { display: flex; height: 100vh; }
        .sidebar {
          width: 280px; background: rgba(255,255,255,0.03); backdrop-filter: blur(20px);
          border-right: 1px solid var(--glass-white); padding: 40px 20px;
          display: flex; flex-direction: column;
        }
        .sidebar-logo { font-size: 1.5rem; font-weight: 800; margin-bottom: 50px; text-align: center; cursor: pointer; }
        .gold-text { color: var(--morocco-gold); }
        .nav-menu { display: flex; flex-direction: column; gap: 10px; flex: 1; }
        .nav-menu button {
          background: transparent; border: none; color: #777; padding: 16px 20px;
          text-align: left; border-radius: 12px; cursor: pointer; font-weight: 600; transition: 0.3s;
        }
        .nav-menu button.active { background: var(--glass-white); color: var(--morocco-gold); }
        .nav-menu button:hover { color: white; background: var(--glass-white); }
        .btn-exit { background: transparent; border: 1px solid #333; color: #777; padding: 12px; border-radius: 10px; cursor: pointer; margin-top: 20px; }

        .main-content { flex: 1; padding: 60px; overflow-y: auto; }
        .page-header h2 { font-size: 2.5rem; font-weight: 800; margin-bottom: 40px; }

        /* --- CARDS & TABLES --- */
        .section-card { background: var(--glass-white); padding: 30px; border-radius: 24px; border: 1px solid var(--glass-white); box-shadow: 0 20px 40px rgba(0,0,0,0.3); }
        .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 15px; margin-bottom: 40px; }
        
        input, select {
          background: rgba(0,0,0,0.4); border: 1px solid #333; padding: 14px;
          border-radius: 12px; color: white; outline: none; transition: 0.3s;
        }
        input:focus { border-color: var(--morocco-gold); }
        .btn-submit { padding: 14px; border: none; border-radius: 12px; font-weight: 700; cursor: pointer; background: var(--royal-red); color: white; }
        .btn-submit.green { background: var(--emerald-green); }
        .btn-submit.gold { background: var(--morocco-gold); color: black; }

        .table-container { margin-top: 20px; border-radius: 16px; overflow: hidden; }
        table { width: 100%; border-collapse: collapse; background: rgba(0,0,0,0.2); }
        th { text-align: left; color: #666; font-size: 0.75rem; text-transform: uppercase; padding: 15px; border-bottom: 1px solid #222; }
        td { padding: 18px 15px; border-bottom: 1px solid #1a1a1a; font-size: 0.95rem; }

        .pill { padding: 5px 12px; border-radius: 6px; font-size: 0.7rem; font-weight: 800; }
        .pill.ACTIVE { background: rgba(0, 98, 51, 0.15); color: #00ff84; border: 1px solid rgba(0,255,132,0.2); }
        .pill.ASSIGNED { background: rgba(193, 39, 45, 0.15); color: #ff4d4d; border: 1px solid rgba(255,77,77,0.2); }
        .cv-link { color: var(--morocco-gold); text-decoration: none; font-weight: bold; }

        .btn-del { background: transparent; border: 1px solid #333; color: #555; padding: 6px 12px; border-radius: 8px; cursor: pointer; transition: 0.3s; }
        .btn-del:hover { color: var(--royal-red); border-color: var(--royal-red); background: rgba(193, 39, 45, 0.1); }

        .fade-in { animation: fadeIn 0.6s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }

        @media (max-width: 1024px) {
          .title-main { font-size: 3rem; }
          .dashboard-layout { flex-direction: column; }
          .sidebar { width: 100%; height: auto; border-right: none; border-bottom: 1px solid #222; }
          .main-content { padding: 30px; }
        }
      `}</style>
    </div>
  );
}

export default App;
