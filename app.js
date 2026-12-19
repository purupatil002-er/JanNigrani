/* =========================================================================
   JANWATCH — standalone static demo (no backend, no external libraries).
   All data below is SAMPLE data. The full production app runs on
   Next.js + PostgreSQL (see the project root).
   ========================================================================= */
"use strict";

/* ------------------------------ sample data ------------------------------ */
const STATUS = {
  submitted: { label: "Submitted", color: "#64748b" },
  under_review: { label: "Under Review", color: "#3b82f6" },
  in_progress: { label: "Work in Progress", color: "#f59e0b" },
  resolved: { label: "Marked Resolved", color: "#8b5cf6" },
  citizen_verification: { label: "Citizen Verification", color: "#06b6d4" },
  closed: { label: "Closed", color: "#22c55e" },
  reopened: { label: "Reopened", color: "#ef4444" },
};
const TRANSITIONS = {
  submitted: ["under_review"], under_review: ["in_progress"], in_progress: ["resolved"],
  resolved: ["citizen_verification", "closed", "reopened"], citizen_verification: ["closed", "reopened"],
  closed: ["reopened"], reopened: ["under_review"],
};
const RATING_OK = ["resolved", "citizen_verification", "closed"];

const CATS = [
  { id: "roads", name: "Damaged Roads & Potholes", icon: "🛣️" },
  { id: "streetlights", name: "Streetlights & Electricity", icon: "💡" },
  { id: "water", name: "Water Supply", icon: "💧" },
  { id: "drainage", name: "Drainage & Sewage", icon: "🕳️" },
  { id: "garbage", name: "Garbage Management", icon: "🗑️" },
  { id: "public-facilities", name: "Public Facilities", icon: "🏫" },
  { id: "other", name: "Other Development Issues", icon: "🏗️" },
];
const CITIES = ["Pune", "Mumbai", "Delhi", "Bengaluru"];

const USERS = [
  { id: "u-admin", name: "Platform Administrator", email: "admin@janwatch.in", password: "admin123", role: "admin" },
  { id: "u-rep1", name: "Anita Deshmukh", email: "rep.pune1@janwatch.in", password: "rep12345", role: "representative", wardId: "w1", verified: true, tenure: "2023-01-15", bio: "Nagarsevak, Ward 14 Kothrud. Focus: roads, water and sanitation." },
  { id: "u-rep2", name: "Sanjay Jadhav", email: "rep.pune2@janwatch.in", password: "rep12345", role: "representative", wardId: "w2", verified: true, tenure: "2023-06-01" },
  { id: "u-rep3", name: "Rajesh Patil", email: "rep.mumbai1@janwatch.in", password: "rep12345", role: "representative", wardId: "w3", verified: true, tenure: "2022-11-20" },
  { id: "u-rep4", name: "Sunita Verma", email: "rep.delhi1@janwatch.in", password: "rep12345", role: "representative", wardId: "w4", verified: false, tenure: "2024-03-01" },
  { id: "u-rep5", name: "Vikram Rao", email: "rep.bengaluru1@janwatch.in", password: "rep12345", role: "representative", wardId: "w5", verified: true, tenure: "2023-08-10" },
  { id: "u-c1", name: "Rahul Sharma", email: "citizen@janwatch.in", password: "citizen123", role: "citizen", wardId: "w1" },
  { id: "u-c2", name: "Priya Nair", email: "priya.citizen@janwatch.in", password: "citizen123", role: "citizen", wardId: "w1" },
  { id: "u-c3", name: "Amit Kulkarni", email: "amit.citizen@janwatch.in", password: "citizen123", role: "citizen", wardId: "w2" },
  { id: "u-c4", name: "Sneha Patil", email: "sneha.citizen@janwatch.in", password: "citizen123", role: "citizen", wardId: "w1" },
  { id: "u-c5", name: "Vikas Singh", email: "vikas.citizen@janwatch.in", password: "citizen123", role: "citizen", wardId: "w3" },
  { id: "u-c6", name: "Meena Iyer", email: "meena.citizen@janwatch.in", password: "citizen123", role: "citizen", wardId: "w4" },
];
const WARDS = [
  { id: "w1", number: "14", name: "Kothrud", city: "Pune", repId: "u-rep1" },
  { id: "w2", number: "22", name: "Bavdhan", city: "Pune", repId: "u-rep2" },
  { id: "w3", number: "187", name: "Bandra West", city: "Mumbai", repId: "u-rep3" },
  { id: "w4", number: "88", name: "Rohini", city: "Delhi", repId: "u-rep4" },
  { id: "w5", number: "132", name: "Jayanagar", city: "Bengaluru", repId: "u-rep5" },
];
const d = (days, h = 10) => { const x = new Date(Date.now() - days * 864e5); x.setHours(h, 30, 0, 0); return x; };
let seq = 1;
const mk = (wardId, cat, title, desc, address, status, createdDays, reporterId, opts = {}) => {
  const w = WARDS.find((x) => x.id === wardId);
  const c = {
    id: "c" + seq++, code: "JW-" + new Date().getFullYear() + "-" + Math.random().toString(16).slice(2, 8).toUpperCase(),
    title, desc, cat, wardId, address, status,
    createdAt: d(createdDays, 9 + (seq % 8)), resolvedAt: opts.resolvedDays ? d(opts.resolvedDays, 16) : null,
    reopenCount: opts.reopen || 0, reporterId, repId: w.repId,
    votes: opts.votes || [], comments: opts.comments || [], ratings: opts.ratings || [], timeline: [],
  };
  const tl = [{ from: null, to: "submitted", note: "Complaint submitted by citizen.", at: c.createdAt, role: "citizen" }];
  if (["under_review","in_progress","resolved","citizen_verification","closed","reopened"].includes(status))
    tl.push({ from: "submitted", to: "under_review", note: "Acknowledged and assigned for review.", at: d(createdDays - 1), role: "representative" });
  if (["in_progress","resolved","citizen_verification","closed","reopened"].includes(status))
    tl.push({ from: "under_review", to: "in_progress", note: "Work order issued to field team.", at: d(createdDays - 2), role: "representative" });
  if (opts.resolvedDays) {
    tl.push({ from: "in_progress", to: "resolved", note: "Work completed — awaiting citizen verification.", at: c.resolvedAt, role: "representative" });
    if (status === "citizen_verification" || status === "closed")
      tl.push({ from: "resolved", to: "citizen_verification", note: "Citizen confirmed the work.", at: d(opts.resolvedDays - 1), role: "citizen" });
    if (status === "closed")
      tl.push({ from: "citizen_verification", to: "closed", note: "Verified and closed by citizen.", at: d(opts.resolvedDays - 2), role: "citizen" });
    if (status === "reopened")
      tl.push({ from: "resolved", to: "reopened", note: "Reopened by citizen — work failed after rain.", at: d(opts.resolvedDays - 2), role: "citizen" });
  }
  c.timeline = tl;
  return c;
};
const COMPLAINTS = [
  mk("w1", "roads", "Large pothole near Kothrud bus stop", "A deep pothole has opened on the main road near the Kothrud bus stop. Two-wheelers swerve dangerously, especially at night. Exists for 3 weeks.", "Kothrud Bus Stop, Paud Road, Pune", "closed", 40, "u-c1", { resolvedDays: 25, votes: ["u-c1","u-c2","u-c3","u-c4","u-c5","u-c6"], comments: [{ by: "u-c2", text: "Dangerous at night, no reflectors at all." }, { by: "u-rep1", official: true, text: "Road repair completed and surface leveled. Please verify." }, { by: "u-c3", text: "Verified — smooth now. Thanks!" }], ratings: [{ by: "u-c1", q: 5, t: 4, s: 5, review: "Fixed before monsoon peak." }, { by: "u-c2", q: 4, t: 4, s: 4, review: "Good, but took a few weeks." }, { by: "u-c4", q: 5, t: 5, s: 5 }, { by: "u-c5", q: 4, t: 3, s: 4 }, { by: "u-c6", q: 5, t: 4, s: 5 }, { by: "u-c3", q: 4, t: 5, s: 4 }] }),
  mk("w1", "streetlights", "Streetlights not working on FC Road lane 7", "Five consecutive streetlights are dead on the lane behind FC Road. Completely dark after 9 PM; residents feel unsafe.", "Lane 7, FC Road, Pune", "resolved", 18, "u-c3", { resolvedDays: 6, votes: ["u-c1","u-c2","u-c4","u-c5","u-c6"], comments: [{ by: "u-c4", text: "Women avoid this lane after dark now." }, { by: "u-rep1", official: true, text: "MSEDCL replaced the faulty ballasts. All 5 lights working." }], ratings: [{ by: "u-c3", q: 5, t: 5, s: 5, review: "Fixed quickly." }, { by: "u-c4", q: 5, t: 4, s: 5 }, { by: "u-c6", q: 4, t: 5, s: 4 }, { by: "u-c1", q: 5, t: 5, s: 5, review: "Safe to walk again at night." }, { by: "u-c2", q: 4, t: 4, s: 4 }, { by: "u-c5", q: 5, t: 5, s: 5 }] }),
  mk("w1", "water", "Water pipeline burst near Kothrud market", "A main water pipeline burst early morning and water has been flowing onto the road continuously. Huge wastage, road damaged.", "Kothrud Market Road, Pune", "closed", 55, "u-c2", { resolvedDays: 50, reopen: 1, votes: ["u-c1","u-c2","u-c3","u-c4","u-c5","u-c6"], comments: [{ by: "u-c5", text: "Water wasted for 2 days before repair." }, { by: "u-rep1", official: true, text: "Pipeline replaced with larger diameter pipe." }], ratings: [{ by: "u-c2", q: 4, t: 2, s: 3, review: "Fixed but water was wasted for days." }, { by: "u-c5", q: 5, t: 3, s: 4 }, { by: "u-c3", q: 4, t: 4, s: 4 }, { by: "u-c1", q: 5, t: 5, s: 5 }, { by: "u-c4", q: 4, t: 4, s: 4 }, { by: "u-c6", q: 5, t: 4, s: 5, review: "Good permanent fix." }] }),
  mk("w1", "drainage", "Blocked drainage causing sewage overflow in Kothrud", "The drainage line near the school is fully blocked. Sewage overflows onto the footpath every evening.", "Near ZP School, Kothrud, Pune", "under_review", 4, "u-c4", { votes: ["u-c1","u-c2","u-c5"], comments: [{ by: "u-c6", text: "Children walk through this to reach school." }] }),
  mk("w1", "public-facilities", "Damaged benches and play equipment in Balgandharva park", "Playground equipment is rusted and broken, benches damaged. Families avoid the park now.", "Balgandharva garden, Pune", "submitted", 2, "u-c6", { votes: ["u-c1","u-c3"] }),
  mk("w2", "roads", "Road dug up and left unfinished in Bavdhan", "A road was dug up for pipeline work 2 months ago and never resurfaced. Full of mud, dangerous for vehicles.", "New Bavdhan road, Ward 22, Pune", "in_progress", 30, "u-c3", { votes: ["u-c1","u-c2","u-c4","u-c5","u-c6"], comments: [{ by: "u-c6", text: "My scooter got damaged here last week." }, { by: "u-rep2", official: true, text: "Resurfacing scheduled this week." }] }),
  mk("w2", "public-facilities", "Public toilet block broken and unusable", "The public toilet near Bavdhan bus depot has broken doors, no water and is unhygienic.", "Bavdhan bus depot, Pune", "submitted", 6, "u-c5", { votes: ["u-c2","u-c4"] }),
  mk("w3", "garbage", "Garbage dump near Bandra West sea link gate", "A large garbage dump has formed near the sea link entry. Tourists and residents complain about the stench.", "Sea Link gate, Bandra West, Mumbai", "resolved", 21, "u-c1", { resolvedDays: 12, votes: ["u-c1","u-c3","u-c5","u-c6"], comments: [{ by: "u-rep3", official: true, text: "Area cleaned, bin installed, daily collection scheduled." }], ratings: [{ by: "u-c1", q: 4, t: 5, s: 4, review: "Clean now." }] }),
  mk("w3", "streetlights", "Dark stretch on Carter Road, Bandra West", "The stretch from Carter Road to Reclamation is completely dark at night. Several streetlights out.", "Carter Road, Bandra West, Mumbai", "in_progress", 12, "u-c5", { votes: ["u-c2","u-c4","u-c6"], comments: [{ by: "u-c6", text: "Joggers avoid this stretch now." }] }),
  mk("w4", "drainage", "Sewage overflow in Rohini Sector 12", "Sewage is overflowing from the manhole near the metro station entry. Foul smell and health risk.", "Rohini Sector 12 metro entry, Delhi", "submitted", 3, "u-c6", { votes: ["u-c1","u-c2","u-c3","u-c4","u-c5"] }),
  mk("w4", "water", "Low water pressure in Rohini for a week", "Water supply pressure has been very low for the past week. Tanks are not filling.", "Rohini Sector 12, Delhi", "under_review", 7, "u-c4", { votes: ["u-c1","u-c5"] }),
  mk("w5", "roads", "Huge pothole on 100 Feet Road, Jayanagar", "Multiple potholes near the signal. Accidents happening almost daily.", "100 Feet Road, Jayanagar, Bengaluru", "reopened", 35, "u-c1", { resolvedDays: 28, reopen: 1, votes: ["u-c2","u-c3","u-c4","u-c5","u-c6"], comments: [{ by: "u-c2", text: "Only patchwork — it broke again in the rain." }, { by: "u-rep5", official: true, text: "We will redo the full stretch, not just patching." }], ratings: [{ by: "u-c1", q: 2, t: 3, s: 2, review: "Patchwork failed within a week." }] }),
  mk("w5", "public-facilities", "Broken play equipment in Jayanagar 4th Block park", "Children's play equipment is broken and rusted. Parents worried about injuries.", "4th Block park, Jayanagar, Bengaluru", "in_progress", 15, "u-c3", { votes: ["u-c1","u-c4"] }),
  mk("w5", "streetlights", "No streetlights on 11th Main, Jayanagar", "Entire stretch of 11th Main is dark after sunset.", "11th Main, 4th Block, Jayanagar, Bengaluru", "resolved", 25, "u-c4", { resolvedDays: 18, votes: ["u-c2","u-c5","u-c6"], comments: [{ by: "u-rep5", official: true, text: "All 8 lights replaced." }], ratings: [{ by: "u-c4", q: 5, t: 5, s: 5 }] }),
];
let REPORTS = [
  { id: "r1", type: "complaint", targetId: COMPLAINTS[0].id, reason: "Possible duplicate — similar pothole reported last month.", reporter: "u-c6", status: "open", at: d(1) },
  { id: "r2", type: "comment", targetId: "first-comment", reason: "Abusive language.", reporter: "u-c2", status: "open", at: d(2) },
];
let AUDIT = [
  { action: "user.login", actor: "Platform Administrator", role: "admin", at: d(0, 8) },
  { action: "ward.created", actor: "Platform Administrator", role: "admin", at: d(1, 9) },
  { action: "representative.created", actor: "Platform Administrator", role: "admin", at: d(1, 10) },
  { action: "complaint.status_changed", actor: "Anita Deshmukh", role: "representative", at: d(3, 15) },
  { action: "report.created", actor: "Meena Iyer", role: "citizen", at: d(1, 12) },
];
let CUSTOM_CATS = [];

/* ------------------------------ state ------------------------------ */
let state = { user: JSON.parse(localStorage.getItem("jw_demo_user") || "null"), filters: { q: "", cat: "", status: "", city: "", ward: "", sort: "latest" }, adminTab: "overview" };
const saveUser = () => localStorage.setItem("jw_demo_user", JSON.stringify(state.user));
const catOf = (c) => CATS.find((x) => x.id === c.cat) || CATS[CATS.length - 1];
const wardOf = (c) => WARDS.find((w) => w.id === c.wardId);
const repOf = (c) => USERS.find((u) => u.id === c.repId);
const userOf = (id) => USERS.find((u) => u.id === id);
const allCats = () => CATS.concat(CUSTOM_CATS);
const catLabel = (id) => (allCats().find((x) => x.id === id) || CATS[CATS.length - 1]).name;

/* ------------------------------ helpers ------------------------------ */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const timeAgo = (dt) => { const m = Math.floor((Date.now() - dt) / 6e4); if (m < 1) return "just now"; if (m < 60) return m + " min ago"; const h = Math.floor(m / 60); if (h < 24) return h + " hr ago"; const dd = Math.floor(h / 24); if (dd < 30) return dd + " day" + (dd > 1 ? "s" : "") + " ago"; return new Date(dt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); };
const fmt = (dt) => !dt ? "—" : new Date(dt).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const stars = (v) => v == null ? "☆☆☆☆☆" : "★".repeat(Math.round(v)) + "☆".repeat(5 - Math.round(v));
const avgRating = (c) => c.ratings.length ? c.ratings.reduce((a, r) => a + (r.q + r.t + r.s) / 3, 0) / c.ratings.length : null;
const badge = (st) => { const m = STATUS[st]; return `<span class="badge" style="background:${m.color}1f;color:${m.color}"><span class="dot" style="background:${m.color}"></span>${m.label}</span>`; };
const avatar = (name, cls = "md") => `<span class="avatar ${cls}">${esc((name || "?").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase())}</span>`;
const initials = (name) => (name || "?").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
let toastTimer;
const toast = (msg) => { const t = $("#toast"); t.textContent = msg; t.classList.remove("hidden"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add("hidden"), 2600); };

/* performance algorithm — identical to the server-side implementation */
function performanceOf(repId) {
  const cs = COMPLAINTS.filter((c) => c.repId === repId);
  const total = cs.length;
  const resolved = cs.filter((c) => ["resolved", "citizen_verification", "closed"].includes(c.status)).length;
  const reopened = cs.reduce((a, c) => a + c.reopenCount, 0);
  const withRes = cs.filter((c) => c.resolvedAt);
  const avgDays = withRes.length ? withRes.reduce((a, c) => a + (c.resolvedAt - c.createdAt) / 864e5, 0) / withRes.length : null;
  const rs = cs.flatMap((c) => c.ratings);
  const avg = (f) => (rs.length ? rs.reduce((a, r) => a + r[f], 0) / rs.length : null);
  const clamp = (v) => Math.max(0, Math.min(100, v));
  const sat = avg("s"), qual = avg("q");
  const b = {
    satisfaction: sat != null ? clamp(sat * 20) : 0,
    resolutionRate: total ? clamp((resolved / total) * 100) : 0,
    resolutionSpeed: avgDays != null ? clamp(100 * (1 - avgDays / 45)) : 0,
    workQuality: qual != null ? clamp(qual * 20) : 0,
    reopening: total ? clamp(100 * (1 - reopened / total)) : 100,
  };
  const score = b.satisfaction * .35 + b.resolutionRate * .25 + b.resolutionSpeed * .15 + b.workQuality * .15 + b.reopening * .1;
  const eligible = rs.length >= 5 && total >= 3;
  return { ...b, score: Math.round(clamp(score) * 10) / 10, eligible, ratingCount: rs.length, avgRating: rs.length ? Math.round(((avg("q") + avg("t") + avg("s")) / 3) * 100) / 100 : null, total, resolved, pending: total - resolved, avgDays: avgDays != null ? Math.round(avgDays * 10) / 10 : null };
}
const scoreBars = (p) => [
  ["Citizen Satisfaction", p.satisfaction, 0.35], ["Resolution Rate", p.resolutionRate, 0.25],
  ["Resolution Speed", p.resolutionSpeed, 0.15], ["Work Quality", p.workQuality, 0.15], ["Reopening Performance", p.reopening, 0.1],
].map(([l, v, w]) => `<div class="sbar"><div class="top"><span>${l}</span><span>${Math.round(v)} <span class="muted">(×${w})</span></span></div><div class="track"><div class="fill" style="width:${Math.min(100, v)}%"></div></div></div>`).join("");

/* mini SVG charts (no libraries) */
function barChart(labels, data, color = "#f59e0b", h = 160) {
  const max = Math.max(1, ...data); const bw = 100 / labels.length;
  const bars = data.map((v, i) => `<rect x="${i * bw + bw * .18}" y="${h - (v / max) * (h - 24)}" width="${bw * .64}" height="${Math.max(2, (v / max) * (h - 24))}" rx="4" fill="${color}"/><text x="${i * bw + bw / 2}" y="${h - 6}" font-size="9" text-anchor="middle" fill="#64748b">${esc(labels[i])}</text>`).join("");
  return `<svg viewBox="0 0 100 ${h}" style="width:100%;height:${h}px" preserveAspectRatio="none">${bars}</svg>`;
}
function donut(data, colorMap) {
  const total = data.reduce((a, b) => a + b.v, 0) || 1; let acc = 0; const R = 40, C = 2 * Math.PI * R;
  const segs = data.map((s) => { const f = s.v / total; const el = `<circle r="${R}" cx="60" cy="60" fill="transparent" stroke="${s.color}" stroke-width="16" stroke-dasharray="${f * C} ${C}" stroke-dashoffset="${-acc * C}" transform="rotate(-90 60 60)"/>`; acc += f; return el; });
  return `<svg viewBox="0 0 120 120" style="width:180px" class="donut">${segs.join("")}<text x="60" y="65" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a">${total}</text></svg>`;
}

/* ------------------------------ nav ------------------------------ */
function navLinks() {
  const links = [["#/", "Home"], ["#/feed", "Complaint Feed"], ["#/leaderboard", "Leaderboard"]];
  const u = state.user;
  if (u?.role === "citizen") links.push(["#/dashboard", "My Dashboard"], ["#/report", "🚧 Report a Problem"]);
  if (u?.role === "representative") links.push(["#/rep", "Rep Dashboard"]);
  if (u?.role === "admin") links.push(["#/admin", "Admin Panel"]);
  return links;
}
function renderNav() {
  const hash = location.hash || "#/";
  $("#nav").innerHTML = navLinks().map(([href, label]) => `<a href="${href}" class="${hash.startsWith(href) && href !== "#/" ? "active" : hash === href ? "active" : ""}">${label}</a>`).join("");
  const u = state.user;
  $("#nav-user").innerHTML = u
    ? `<span class="chip-user">${avatar(u.name, "sm")}<span>${esc(u.name.split(" ")[0])}</span><span class="role-tag">${u.role === "representative" ? "Nagarsevak" : u.role}</span></span><button class="btn btn-ghost sm" style="color:#cbd5e1;border-color:var(--navy-700)" id="logout-btn">Logout</button>`
    : `<a class="btn btn-ghost sm" style="color:#e2e8f0;border-color:var(--navy-700)" href="#/login">Login</a><a class="btn btn-brand sm" href="#/register">Join JANWATCH</a>`;
  const lb = $("#logout-btn"); if (lb) lb.onclick = () => { state.user = null; saveUser(); renderNav(); location.hash = "#/"; toast("Logged out."); };
  $("#menu-btn").onclick = () => $("#nav").classList.toggle("open");
}

/* ------------------------------ components ------------------------------ */
const complaintCard = (c) => {
  const cat = catOf(c), w = wardOf(c), rep = repOf(c), ar = avgRating(c);
  return `<a class="ccard" href="#/complaint/${c.id}">
    <div class="ph">${cat.icon}<span class="code">${c.code}</span><span class="st">${badge(c.status)}</span></div>
    <div class="body">
      <span class="cat">${cat.icon} ${esc(cat.name)}</span>
      <h3>${esc(c.title)}</h3>
      <p class="desc">${esc(c.desc)}</p>
      <div class="loc">📍 ${esc(c.address)} · Ward ${w.number}, ${w.city}</div>
      ${rep ? `<div class="loc">🧑‍💼 ${esc(rep.name)}</div>` : ""}
      <div class="meta"><span>👍 ${c.votes.length}</span><span>💬 ${c.comments.length}</span><span class="stars">${ar != null ? stars(ar) + " " + ar.toFixed(1) : "☆☆☆☆☆"}</span><span class="muted">${timeAgo(c.createdAt)}</span></div>
    </div></a>`;
};
const kpi = (label, value, icon, hint) => `<div class="kpi"><div class="l"><span>${label}</span><span class="ic">${icon}</span></div><div class="v">${value}</div>${hint ? `<div class="small muted">${hint}</div>` : ""}</div>`;

/* ------------------------------ views ------------------------------ */
function viewHome() {
  const total = COMPLAINTS.length, citizens = USERS.filter((u) => u.role === "citizen").length,
    reps = USERS.filter((u) => u.role === "representative").length, resolved = COMPLAINTS.filter((c) => ["resolved", "citizen_verification", "closed"].includes(c.status)).length,
    ratings = COMPLAINTS.reduce((a, c) => a + c.ratings.length, 0);
  const leaders = leaderboard().slice(0, 3);
  const latest = [...COMPLAINTS].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6);
  return `
  <section class="hero">
    <span class="eyebrow">🇮🇳 Citizen-Powered E-Governance · Demo</span>
    <h1>Your Area. Your Voice.<span>Your Accountability.</span></h1>
    <p class="lead">JANWATCH lets citizens report local infrastructure problems with photo evidence, follow them through every stage of resolution, and hold their elected Nagarsevak accountable with transparent, data-driven performance scores.</p>
    <div class="cta">
      <a class="btn btn-brand" href="#/report">🚧 Report a Problem</a>
      <a class="btn" style="background:var(--navy-800);color:#fff" href="#/feed">Browse Public Complaints</a>
      <a class="btn" style="background:var(--navy-800);color:#fff" href="#/leaderboard">🏆 Leaderboard</a>
    </div>
    <div class="stat-band">
      ${[["📢", total, "Complaints Reported"], ["🙋", citizens, "Citizens Engaged"], ["🧑‍💼", reps, "Nagarsevaks Tracked"], ["🗺️", WARDS.length, "Wards Covered"], ["⭐", ratings, "Work Ratings"]].map(([i, v, l]) => `<div class="st"><div class="ic">${i}</div><div class="v">${v}</div><div class="l">${l}</div></div>`).join("")}
    </div>
  </section>

  <section class="section"><h2>How JANWATCH Works</h2><p class="sub">A transparent loop between citizens and their elected representatives.</p>
    <div class="grid g3">
      ${[["📸", "1 · Report Anonymously", "Submit a complaint with a photo, category, ward and location. A unique ID is generated and your identity is never shown publicly."],
        ["🔄", "2 · Track Every Stage", "Follow the official workflow — Submitted → Under Review → Work in Progress → Resolved → Citizen Verification → Closed — with a permanent timeline."],
        ["⭐", "3 · Rate & Rank", "Rate completed work on quality, timeliness and satisfaction. Ratings feed a transparent 100-point score for every Nagarsevak on a public leaderboard."]]
        .map(([i, t, b]) => `<div class="card"><div style="font-size:34px">${i}</div><h3 style="margin:10px 0 6px">${t}</h3><p class="small muted" style="line-height:1.6;margin:0">${b}</p></div>`).join("")}
    </div>
  </section>

  <section class="section"><h2>What Can You Report?</h2><p class="sub">Tap a category to open the feed filtered to it.</p>
    <div class="grid g4">${allCats().map((c) => `<a class="card" style="text-decoration:none;transition:.15s" href="#/feed?cat=${c.id}"><div style="font-size:30px">${c.icon}</div><h3 style="margin:10px 0 4px;font-size:14px">${esc(c.name)}</h3></a>`).join("")}</div>
  </section>

  <section class="section"><div class="row between" style="margin-bottom:16px"><div><h2>🏆 Top-Performing Representatives</h2><p class="sub">Ranked by the transparent 0–100 algorithm. Insufficient-data reps are never ranked.</p></div>
    <a class="btn btn-navy sm" href="#/leaderboard">Full Leaderboard →</a></div>
    <div class="grid g3">${leaders.length ? leaders.map((e) => leaderRow(e, true)).join("") : `<div class="empty"><div class="ic">🏆</div><h3>No representatives ranked yet</h3></div>`}</div>
  </section>

  <section class="section"><div class="row between" style="margin-bottom:16px"><div><h2>📢 Latest Public Complaints</h2><p class="sub">Real issues reported by citizens — identities protected.</p></div>
    <a class="btn btn-navy sm" href="#/feed">Open Full Feed →</a></div>
    <div class="grid g3">${latest.map(complaintCard).join("")}</div>
  </section>

  <section class="section"><div class="card"><h3 class="panel-title">Complaint Workflow</h3>
    <div class="workflow">${["submitted", "under_review", "in_progress", "resolved", "citizen_verification", "closed"].map((s, i, arr) => `<span class="badge" style="background:${STATUS[s].color}1f;color:${STATUS[s].color}">${i + 1}. ${STATUS[s].label}</span>${i < arr.length - 1 ? '<span class="muted">→</span>' : ""}`).join("")}<span class="muted">·</span><span class="badge" style="background:#ef44441f;color:#ef4444">↩ Reopened if unsatisfactory</span></div>
  </div></section>`;
}

function viewLogin() {
  return `<div class="auth-wrap"><div class="auth-card">
    <div class="head"><div class="ic">🏛️</div><h2 style="margin:12px 0 4px">Welcome back</h2><p class="small muted">Sign in as Citizen, Nagarsevak or Administrator.</p></div>
    <div id="login-err"></div>
    <form id="login-form">
      <div class="field"><label class="lbl">Email</label><input type="email" id="l-email" required placeholder="you@example.in" /></div>
      <div class="field"><label class="lbl">Password</label><input type="password" id="l-pass" required placeholder="••••••••" /></div>
      <button class="btn btn-navy" style="width:100%" type="submit">Sign In</button>
    </form>
    <p class="small muted" style="text-align:center;margin-top:14px">New here? <a href="#/register" style="color:var(--brand-600);font-weight:700">Create a citizen account</a></p>
    <div class="alert info" style="margin-top:14px"><b>Demo accounts (sample data):</b><br/>admin@janwatch.in / admin123<br/>rep.pune1@janwatch.in / rep12345<br/>citizen@janwatch.in / citizen123</div>
  </div></div>`;
}
function bindLogin() {
  $("#login-form").onsubmit = (e) => {
    e.preventDefault();
    const email = $("#l-email").value.trim().toLowerCase(), pass = $("#l-pass").value;
    const u = USERS.find((x) => x.email === email && x.password === pass);
    if (!u) { $("#login-err").innerHTML = `<div class="alert err">Invalid email or password.</div>`; return; }
    state.user = u; saveUser(); renderNav();
    location.hash = u.role === "admin" ? "#/admin" : u.role === "representative" ? "#/rep" : "#/dashboard";
    toast(`Welcome, ${u.name.split(" ")[0]}!`);
  };
}

function viewRegister() {
  return `<div class="auth-wrap" style="max-width:520px"><div class="auth-card">
    <div class="head"><div class="ic" style="background:var(--navy-900)">🙋</div><h2 style="margin:12px 0 4px">Join JANWATCH as a Citizen</h2><p class="small muted">Report problems in your area — anonymously.</p></div>
    <div id="reg-err"></div>
    <form id="reg-form">
      <div class="field"><label class="lbl">Full Name</label><input id="r-name" required placeholder="As per ID" /></div>
      <div class="field"><label class="lbl">Email</label><input id="r-email" type="email" required placeholder="you@example.in" /></div>
      <div class="field"><label class="lbl">Password (min 8)</label><input id="r-pass" type="password" required minlength="8" /></div>
      <div class="grid g2"><div class="field"><label class="lbl">City</label><select id="r-city"><option value="">Select…</option>${CITIES.map((c) => `<option>${c}</option>`).join("")}</select></div>
      <div class="field"><label class="lbl">Ward</label><select id="r-ward"><option value="">Select…</option>${WARDS.map((w) => `<option value="${w.id}">Ward ${w.number} — ${w.name} (${w.city})</option>`).join("")}</select></div></div>
      <div class="alert info">🛡️ Your details are stored privately and never shown on public complaints or comments.</div>
      <button class="btn btn-brand" style="width:100%" type="submit">Create Citizen Account</button>
    </form>
    <p class="small muted" style="text-align:center;margin-top:14px">Already registered? <a href="#/login" style="color:var(--brand-600);font-weight:700">Sign in</a></p>
  </div></div>`;
}
function bindRegister() {
  $("#reg-form").onsubmit = (e) => {
    e.preventDefault();
    const name = $("#r-name").value.trim(), email = $("#r-email").value.trim().toLowerCase(), pass = $("#r-pass").value, wardId = $("#r-ward").value;
    if (USERS.some((u) => u.email === email)) { $("#reg-err").innerHTML = `<div class="alert err">Email already registered.</div>`; return; }
    const u = { id: "u-" + Date.now(), name, email, password: pass, role: "citizen", wardId: wardId || null };
    USERS.push(u); state.user = u; saveUser(); renderNav();
    location.hash = "#/dashboard"; toast("Account created. Welcome to JANWATCH!");
  };
}

function feedList() {
  const f = state.filters;
  let list = COMPLAINTS.filter((c) => !c.hidden);
  if (f.q) { const q = f.q.toLowerCase(); list = list.filter((c) => (c.title + c.desc + c.address).toLowerCase().includes(q)); }
  if (f.cat) list = list.filter((c) => c.cat === f.cat);
  if (f.status) list = list.filter((c) => c.status === f.status);
  if (f.city) list = list.filter((c) => wardOf(c).city === f.city);
  if (f.ward) list = list.filter((c) => c.wardId === f.ward);
  if (f.sort === "most_supported") list = [...list].sort((a, b) => b.votes.length - a.votes.length);
  else if (f.sort === "most_discussed") list = [...list].sort((a, b) => b.comments.length - a.comments.length);
  else list = [...list].sort((a, b) => b.createdAt - a.createdAt);
  return list;
}
function viewFeed() {
  const f = state.filters;
  const cityWards = WARDS.filter((w) => !f.city || w.city === f.city);
  const list = feedList(); const per = 9; const page = state.page || 1; const pages = Math.max(1, Math.ceil(list.length / per));
  const items = list.slice((page - 1) * per, page * per);
  return `<h1 style="font-size:26px;font-weight:800;margin:0 0 4px">📢 Public Complaint Feed</h1>
  <p class="sub" style="color:var(--muted);font-size:14px;margin:0 0 18px">Every report is public. Every reporter stays anonymous. ${state.user ? "" : `<a href="#/login" style="color:var(--brand-600);font-weight:700">Log in</a> to support, comment and rate.`}</p>
  <div class="row mb" style="justify-content:flex-end"><a class="btn btn-brand sm" href="#/report">🚧 Report a Problem</a></div>
  <div class="card filters">
    <input placeholder="🔍 Search title, description, address…" value="${esc(f.q)}" id="f-q" />
    <select id="f-cat"><option value="">All categories</option>${allCats().map((c) => `<option value="${c.id}" ${f.cat === c.id ? "selected" : ""}>${c.icon} ${esc(c.name)}</option>`).join("")}</select>
    <select id="f-status"><option value="">All statuses</option>${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${f.status === k ? "selected" : ""}>${v.label}</option>`).join("")}</select>
    <select id="f-city"><option value="">All cities</option>${CITIES.map((c) => `<option ${f.city === c ? "selected" : ""}>${c}</option>`).join("")}</select>
    <select id="f-ward"><option value="">All wards</option>${cityWards.map((w) => `<option value="${w.id}" ${f.ward === w.id ? "selected" : ""}>Ward ${w.number} — ${w.name}</option>`).join("")}</select>
    <select id="f-sort"><option value="latest" ${f.sort === "latest" ? "selected" : ""}>🕒 Latest</option><option value="most_supported" ${f.sort === "most_supported" ? "selected" : ""}>👍 Most Supported</option><option value="most_discussed" ${f.sort === "most_discussed" ? "selected" : ""}>💬 Most Discussed</option></select>
  </div>
  <div class="row between mb small muted"><span class="bold">${list.length} complaint${list.length === 1 ? "" : "s"} found</span><span>Page ${page} of ${pages}</span></div>
  ${items.length ? `<div class="grid g3">${items.map(complaintCard).join("")}</div>` : `<div class="empty"><div class="ic">🔍</div><h3>No complaints match your filters</h3><p>Try clearing the search or choosing another ward/category.</p></div>`}
  ${pages > 1 ? `<div class="pager">${Array.from({ length: pages }, (_, i) => `<button class="${i + 1 === page ? "active" : ""}" data-p="${i + 1}">${i + 1}</button>`).join("")}</div>` : ""}`;
}
function bindFeed() {
  const f = state.filters;
  const upd = () => { state.page = 1; render(); };
  $("#f-q").oninput = (e) => { f.q = e.target.value; };
  $("#f-q").onchange = upd;
  $("#f-cat").onchange = (e) => { f.cat = e.target.value; upd(); };
  $("#f-status").onchange = (e) => { f.status = e.target.value; upd(); };
  $("#f-city").onchange = (e) => { f.city = e.target.value; f.ward = ""; upd(); };
  $("#f-ward").onchange = (e) => { f.ward = e.target.value; upd(); };
  $("#f-sort").onchange = (e) => { f.sort = e.target.value; upd(); };
  $$(".pager button").forEach((b) => (b.onclick = () => { state.page = +b.dataset.p; render(); window.scrollTo({ top: 0 }); }));
}

function viewComplaint(id) {
  const c = COMPLAINTS.find((x) => x.id === id);
  if (!c) return `<div class="empty"><div class="ic">🕳️</div><h3>Complaint not found</h3><p><a href="#/feed">Back to feed</a></p></div>`;
  const w = wardOf(c), rep = repOf(c), cat = catOf(c), ar = avgRating(c);
  const u = state.user;
  const hasVoted = u && c.votes.includes(u.id);
  const hasRated = u && c.ratings.some((r) => r.by === u.id);
  const canRate = u && u.role === "citizen" && c.repId !== u.id && RATING_OK.includes(c.status) && !hasRated;
  const canReopen = u && u.role === "citizen" && c.repId !== u.id && ["resolved", "citizen_verification"].includes(c.status);
  const canManage = u && (u.role === "admin" || (u.role === "representative" && c.repId === u.id));
  return `<p><a href="#/feed" style="color:var(--brand-600);font-weight:700;font-size:13px">← Back to feed</a></p>
  <div class="grid" style="grid-template-columns:2fr 1fr;gap:20px" id="detail-grid">
    <div>
      <div class="card mb">
        <div class="tagrow"><span class="codechip">${c.code}</span>${badge(c.status)}<span class="badge" style="background:#f1f5f9;color:#475569">${cat.icon} ${esc(cat.name)}</span><span class="small muted">Reported ${timeAgo(c.createdAt)}</span></div>
        <div class="detail-head"><h1>${esc(c.title)}</h1></div>
        <div class="row small muted"><span>📍 ${esc(c.address)}</span><span>🗺️ Ward ${w.number} — ${w.name}, ${w.city}</span>${c.resolvedAt ? `<span>✅ Resolved ${timeAgo(c.resolvedAt)}</span>` : ""}${c.reopenCount ? `<span style="color:var(--red);font-weight:700">↩ Reopened ${c.reopenCount}×</span>` : ""}</div>
        <div class="ph-big">${cat.icon}</div>
        <p style="white-space:pre-wrap;line-height:1.7;color:#334155;font-size:14px">${esc(c.desc)}</p>
        <div class="row" style="border-top:1px solid var(--line);padding-top:14px;margin-top:8px;text-align:center;justify-content:space-around">
          <div><b style="font-size:20px">${c.votes.length}</b><div class="small muted" style="text-transform:uppercase;font-size:10px;font-weight:800">Supporters</div></div>
          <div><b style="font-size:20px">${c.comments.length}</b><div class="small muted" style="text-transform:uppercase;font-size:10px;font-weight:800">Comments</div></div>
          <div><span class="stars">${ar != null ? stars(ar) : "☆☆☆☆☆"}</span> ${ar != null ? `<b>${ar.toFixed(1)}</b>` : ""} <div class="small muted" style="text-transform:uppercase;font-size:10px;font-weight:800">${c.ratings.length} ratings</div></div>
        </div>
      </div>
      <div class="card mb"><h3 class="panel-title">🕒 Activity Timeline</h3><ol class="timeline">
        ${c.timeline.map((t) => `<li><span style="position:absolute;left:-28px;top:4px;width:12px;height:12px;border-radius:50%;border:2px solid #fff;background:${STATUS[t.to]?.color || "#64748b"}"></span>
          <div class="row" style="gap:8px"><b>${t.from ? STATUS[t.from].label : "—"} → ${STATUS[t.to].label}</b><span class="badge" style="background:#f1f5f9;color:#475569">${t.role === "representative" ? "Nagarsevak" : t.role}</span><span class="small muted">${fmt(t.at)}</span></div>
          ${t.note ? `<p class="small muted" style="margin:4px 0 0">${esc(t.note)}</p>` : ""}</li>`).join("")}
      </ol></div>
      <div class="card mb"><h3 class="panel-title">💬 Public Discussion (${c.comments.length})</h3>
        ${c.comments.length ? c.comments.map((cm) => `<div class="comment"><div class="row between"><span class="who ${cm.official ? "official" : ""}">${cm.official ? "Official Response" : "Citizen"}</span><span class="small muted">${timeAgo(cm.at)}</span></div><p style="margin:8px 0 0;font-size:14px;line-height:1.6">${esc(cm.text)}</p></div>`).join("") : `<p class="small muted">No comments yet — start the discussion anonymously.</p>`}
        ${u ? `<form id="c-form" class="mt"><textarea id="c-text" rows="3" maxlength="1000" placeholder="Add an anonymous comment…" style="margin-bottom:8px"></textarea>
          <div class="row between"><span class="small muted">(posted as “Citizen”${u.role === "representative" ? " / “Official Response”" : ""})</span><button class="btn btn-navy sm" type="submit">Post Comment</button></div></form>`
        : `<div class="alert info mt">🔒 <a href="#/login" style="font-weight:800">Log in</a> to join the discussion anonymously.</div>`}
      </div>
      <div class="card"><h3 class="panel-title">⭐ Citizen Ratings (${c.ratings.length})</h3>
        ${c.ratings.length ? c.ratings.map((r) => `<div class="comment"><div class="row between"><span class="stars">${stars((r.q + r.t + r.s) / 3)} <b>${((r.q + r.t + r.s) / 3).toFixed(1)}</b></span><span class="small muted">${timeAgo(r.at)}</span></div>
          <div class="small muted">Quality ${r.q}★ · Timeliness ${r.t}★ · Satisfaction ${r.s}★</div>
          ${r.review ? `<p style="margin:6px 0 0;font-size:13px;font-style:italic">“${esc(r.review)}”</p>` : ""}</div>`).join("") : `<p class="small muted">Ratings become available once the work is marked resolved.</p>`}
      </div>
    </div>
    <div>
      <div class="card mb"><h3 class="panel-title">Take Action</h3>
        ${!u ? `<div class="alert info">🔒 <a href="#/login" style="font-weight:800">Log in</a> to support, comment, rate or report.</div>` : ""}
        <button class="btn ${hasVoted ? "btn-brand" : "btn-ghost"}" id="vote-btn" style="width:100%" ${!u ? "disabled" : ""}>👍 ${hasVoted ? "Supported" : "Support"} (${c.votes.length})</button>
        ${canRate ? `<button class="btn btn-brand mt" id="rate-open" style="width:100%">⭐ Rate the Completed Work</button>
          <form id="rate-form" class="mt hidden">
            ${[["Quality of work", "q"], ["Timeliness", "t"], ["Satisfaction", "s"]].map(([l, k]) => `<div class="field"><label class="lbl">${l}</label><select id="rate-${k}">${[5, 4, 3, 2, 1].map((n) => `<option value="${n}">${n} ★</option>`).join("")}</select></div>`).join("")}
            <div class="field"><label class="lbl">Written review (optional)</label><textarea id="rate-review" rows="2" maxlength="1000"></textarea></div>
            <button class="btn btn-navy" style="width:100%" type="submit">Submit Rating</button>
          </form>` : ""}
        ${hasRated ? `<div class="alert ok mt">⭐ You already rated this work. Thank you!</div>` : ""}
        ${canReopen ? `<button class="btn btn-red mt" id="reopen-btn" style="width:100%">↩ Reopen Complaint</button>` : ""}
        ${u && u.role === "citizen" && c.repId !== u.id && ["resolved", "citizen_verification"].includes(c.status) ? `<button class="btn btn-green mt" id="verify-btn" style="width:100%">✅ ${c.status === "resolved" ? "Verify Work Done" : "Confirm & Close"}</button>` : ""}
        ${canManage ? `<div class="mt" style="border:2px solid rgba(10,22,40,.12);border-radius:12px;padding:12px;background:rgba(10,22,40,.03)">
          <label class="lbl">🧑‍💼 Official status update</label>
          <select id="st-to" style="margin-bottom:8px">${(TRANSITIONS[c.status] || []).map((s) => `<option value="${s}">→ ${STATUS[s].label}</option>`).join("") || `<option value="${c.status}">${STATUS[c.status].label} (terminal)</option>`}</select>
          <textarea id="st-note" rows="2" placeholder="Official note / work details…" style="margin-bottom:8px"></textarea>
          <button class="btn btn-navy sm" id="st-btn" style="width:100%" ${(TRANSITIONS[c.status] || []).length ? "" : "disabled"}>Update Status</button>
        </div>` : ""}
        ${u ? `<button class="btn btn-ghost sm mt" id="report-btn" style="width:100%">🚩 Report this complaint</button>` : ""}
        <p class="small muted mt">${c.code} · Your identity is never attached to public actions.</p>
      </div>
      <div class="card mb"><h3 class="panel-title">🧑‍💼 Assigned Representative</h3>
        ${rep ? `<a href="#/profile/${rep.id}" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit">${avatar(rep.name, "md")}<span><b>${esc(rep.name)}</b> ${rep.verified ? '<span class="verified">✔ Verified</span>' : '<span class="unverified">Pending</span>'}<br/><span class="small muted">Ward ${w.number} · ${w.city}</span></span></a>` : `<p class="small muted">No representative assigned to this ward yet.</p>`}
      </div>
      <div class="card"><h3 class="panel-title">ℹ️ About this complaint</h3>
        <div class="small" style="display:grid;gap:8px">
          <div class="row between"><span class="muted">Complaint ID</span><b class="mono">${c.code}</b></div>
          <div class="row between"><span class="muted">Filed by</span><b>Anonymous Citizen 🕶️</b></div>
          <div class="row between"><span class="muted">Date</span><b>${fmt(c.createdAt)}</b></div>
          <div class="row between"><span class="muted">Location</span><b style="text-align:right">${esc(c.address)}</b></div>
        </div></div>
    </div>
  </div>
  <style>@media(max-width:900px){#detail-grid{grid-template-columns:1fr!important}}</style>`;
}
function bindComplaint(id) {
  const c = COMPLAINTS.find((x) => x.id === id); const u = state.user; if (!c) return;
  const vb = $("#vote-btn"); if (vb) vb.onclick = () => { if (!u) return; const i = c.votes.indexOf(u.id); i >= 0 ? c.votes.splice(i, 1) : c.votes.push(u.id); AUDIT.unshift({ action: "vote.toggled", actor: u.name, role: u.role, at: new Date() }); render(); };
  const ro = $("#rate-open"); if (ro) ro.onclick = () => $("#rate-form").classList.toggle("hidden");
  const rf = $("#rate-form"); if (rf) rf.onsubmit = (e) => { e.preventDefault(); c.ratings.push({ by: u.id, q: +$("#rate-q").value, t: +$("#rate-t").value, s: +$("#rate-s").value, review: $("#rate-review").value.trim() || null, at: new Date() }); AUDIT.unshift({ action: "rating.created", actor: u.name, role: u.role, at: new Date() }); toast("Rating submitted — thank you!"); render(); };
  const rb = $("#reopen-btn"); if (rb) rb.onclick = () => { const from = c.status; c.status = "reopened"; c.reopenCount++; c.resolvedAt = null; c.timeline.push({ from, to: "reopened", note: "Reopened by citizen — work incomplete or unsatisfactory.", at: new Date(), role: "citizen" }); AUDIT.unshift({ action: "complaint.reopened", actor: u.name, role: u.role, at: new Date() }); toast("Complaint reopened."); render(); };
  const vf = $("#verify-btn"); if (vf) vf.onclick = () => { const from = c.status; const to = from === "resolved" ? "citizen_verification" : "closed"; c.status = to; c.timeline.push({ from, to, note: to === "closed" ? "Verified and closed by citizen." : "Citizen confirmed the work.", at: new Date(), role: "citizen" }); AUDIT.unshift({ action: "complaint.verified", actor: u.name, role: u.role, at: new Date() }); toast("Verified."); render(); };
  const cf = $("#c-form"); if (cf) cf.onsubmit = (e) => { e.preventDefault(); const t = $("#c-text").value.trim(); if (t.length < 2) return; c.comments.push({ by: u.id, official: u.role === "representative" && c.repId === u.id, text: t, at: new Date() }); AUDIT.unshift({ action: "comment.created", actor: u.name, role: u.role, at: new Date() }); render(); };
  const sb = $("#st-btn"); if (sb) sb.onclick = () => { const to = $("#st-to").value; if (to === c.status) return; const from = c.status; c.status = to; if (["resolved", "citizen_verification", "closed"].includes(to) && !c.resolvedAt) c.resolvedAt = new Date(); if (to === "reopened") c.resolvedAt = null; c.timeline.push({ from, to, note: $("#st-note").value.trim() || null, at: new Date(), role: u.role }); AUDIT.unshift({ action: "complaint.status_changed", actor: u.name, role: u.role, at: new Date() }); toast(`Status → ${STATUS[to].label}`); render(); };
  const rep = $("#report-btn"); if (rep) rep.onclick = () => { const reason = prompt("Why report this complaint? (fake / abusive / duplicate)"); if (reason && reason.length >= 5) { REPORTS.unshift({ id: "r" + Date.now(), type: "complaint", targetId: c.id, reason, reporter: u.id, status: "open", at: new Date() }); toast("Report submitted to moderators."); } };
}

function viewReport() {
  const u = state.user;
  return `<h1 style="font-size:26px;font-weight:800;margin:0 0 4px">🚧 Report a Problem</h1>
  <p class="sub" style="color:var(--muted);font-size:14px;margin:0 0 18px">Published anonymously with a unique ID and routed to the ward's Nagarsevak.</p>
  <form id="rep-form" class="card" style="max-width:720px">
    <div class="field"><label class="lbl">Complaint Title *</label><input id="p-title" required minlength="5" maxlength="200" placeholder="e.g. Large pothole near bus stop" /></div>
    <div class="field"><label class="lbl">Detailed Description *</label><textarea id="p-desc" rows="5" required minlength="10" placeholder="Describe the problem, since when it exists, and its impact…"></textarea></div>
    <div class="grid g2">
      <div class="field"><label class="lbl">Category *</label><select id="p-cat" required><option value="">Select…</option>${allCats().map((c) => `<option value="${c.id}">${c.icon} ${esc(c.name)}</option>`).join("")}</select></div>
      <div class="field"><label class="lbl">Photograph (demo: pick an emoji)</label><select id="p-photo"><option value="📸">📸 Photo attached</option><option value="🖼️">🖼️ Image attached</option><option value="">No photo</option></select></div>
    </div>
    <div class="grid g2">
      <div class="field"><label class="lbl">City *</label><select id="p-city" required><option value="">Select…</option>${CITIES.map((c) => `<option>${c}</option>`).join("")}</select></div>
      <div class="field"><label class="lbl">Ward *</label><select id="p-ward" required><option value="">Select…</option></select></div>
    </div>
    <div class="field"><label class="lbl">Location / Address *</label><input id="p-addr" required placeholder="Street, landmark, area…" /></div>
    <div class="alert info">🛡️ Privacy: this complaint is published anonymously. The Nagarsevak is assigned automatically from the selected ward.</div>
    <div id="rep-err"></div>
    <button class="btn btn-brand" style="width:100%" type="submit">🚧 Submit Complaint Anonymously</button>
  </form>`;
}
function bindReport() {
  const citySel = $("#p-city"), wardSel = $("#p-ward");
  citySel.onchange = () => { wardSel.innerHTML = '<option value="">Select…</option>' + WARDS.filter((w) => w.city === citySel.value).map((w) => `<option value="${w.id}">Ward ${w.number} — ${w.name}</option>`).join(""); };
  $("#rep-form").onsubmit = (e) => {
    e.preventDefault();
    const wardId = wardSel.value, city = citySel.value;
    if (!wardId || !city) { $("#rep-err").innerHTML = `<div class="alert err">Please select city and ward.</div>`; return; }
    const w = WARDS.find((x) => x.id === wardId);
    const c = mk(wardId, $("#p-cat").value, $("#p-title").value.trim(), $("#p-desc").value.trim(), $("#p-addr").value.trim(), "submitted", 0, state.user.id, { votes: [], comments: [] });
    COMPLAINTS.unshift(c);
    AUDIT.unshift({ action: "complaint.created", actor: state.user.name, role: "citizen", at: new Date() });
    location.hash = "#/complaint/" + c.id; toast(`Complaint ${c.code} submitted!`);
  };
}

function viewDashboard() {
  const u = state.user; const myWard = WARDS.find((w) => w.id === u.wardId);
  const wardCs = myWard ? COMPLAINTS.filter((c) => c.wardId === myWard.id) : COMPLAINTS;
  const pending = wardCs.filter((c) => ["submitted", "under_review", "in_progress", "reopened"].includes(c.status)).length;
  const resolved = wardCs.filter((c) => ["resolved", "citizen_verification", "closed"].includes(c.status)).length;
  const mine = COMPLAINTS.filter((c) => c.reporterId === u.id).sort((a, b) => b.createdAt - a.createdAt);
  const recent = [...COMPLAINTS].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6);
  return `<div class="card" style="background:var(--navy-950);color:#fff;border:0;border-radius:24px;padding:28px;margin-bottom:22px;display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between;align-items:center">
    <div><div class="small" style="color:var(--brand-300);font-weight:800;letter-spacing:1.5px;text-transform:uppercase">Citizen Dashboard</div>
    <h1 style="margin:6px 0;font-size:26px">Namaste, ${esc(u.name.split(" ")[0])} 👋</h1>
    <p class="small" style="color:#cbd5e1;margin:0">${myWard ? `Tracking Ward ${myWard.number} — ${myWard.name}, ${myWard.city}.` : "Pick your ward while reporting a problem."}</p></div>
    <a class="btn btn-brand" href="#/report">🚧 Report a Problem</a></div>
  <div class="kpis">${kpi("Complaints in Your Ward", wardCs.length, "📢")}${kpi("Pending", pending, "⏳")}${kpi("Resolved", resolved, "✅")}${kpi("My Reports", mine.length, "🧾")}</div>
  <div class="grid" style="grid-template-columns:2fr 1fr;gap:20px">
    <div>
      <div class="card mb"><h3 class="panel-title">🧾 My Complaints</h3>
        ${mine.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>ID</th><th>Issue</th><th>Ward</th><th>Status</th><th>👍</th><th>Filed</th></tr></thead><tbody>
        ${mine.map((c) => `<tr><td class="mono" style="color:var(--brand-600);font-weight:700"><a href="#/complaint/${c.id}">${c.code}</a></td><td><a href="#/complaint/${c.id}" style="font-weight:600">${esc(c.title)}</a></td><td class="muted">W${wardOf(c).number}</td><td>${badge(c.status)}</td><td>${c.votes.length}</td><td class="small muted">${timeAgo(c.createdAt)}</td></tr>`).join("")}
        </tbody></table></div>` : `<div class="empty"><div class="ic">🕊️</div><h3>Nothing reported yet</h3><p>Spot a pothole or broken streetlight? Report it — it goes straight to your ward's Nagarsevak.</p></div>`}
      </div>
      <div class="card"><h3 class="panel-title">📢 Recently Reported</h3><div class="grid g2">${recent.map(complaintCard).join("")}</div></div>
    </div>
    <div>
      <div class="card mb"><h3 class="panel-title">🏆 Top Representatives</h3>
        ${leaderboard().slice(0, 5).map((e) => `<a href="#/profile/${e.rep.id}" style="display:flex;gap:10px;align-items:center;padding:10px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px;text-decoration:none;color:inherit">${avatar(e.rep.name, "sm")}<span style="flex:1;min-width:0"><b class="small">${e.rank ? "#" + e.rank + " " : ""}${esc(e.rep.name)}</b><br/><span class="small muted">Ward ${e.rep.ward?.number} · ${e.rep.ward?.city}</span></span>${e.rank ? `<b style="color:var(--brand-600)">${e.p.score}</b>` : `<span class="small muted">N/A</span>`}</a>`).join("")}
        <a href="#/leaderboard" class="small" style="display:block;text-align:center;color:var(--brand-600);font-weight:700;margin-top:6px">View full leaderboard →</a></div>
      <div class="card"><h3 class="panel-title">👤 My Profile</h3>
        <div class="row" style="gap:12px">${avatar(u.name, "lg")}<div><b>${esc(u.name)}</b><br/><span class="small muted">${esc(u.email)}</span><br/><span class="role-tag" style="display:inline-block;margin-top:6px">Citizen</span></div></div></div>
    </div>
  </div>
  <style>@media(max-width:900px){.grid{grid-template-columns:1fr!important}}</style>`;
}

function viewRep() {
  const u = state.user; const p = performanceOf(u.id);
  const mine = COMPLAINTS.filter((c) => c.repId === u.id).sort((a, b) => b.createdAt - a.createdAt);
  const ward = WARDS.find((w) => w.id === u.wardId);
  const sc = {}; mine.forEach((c) => (sc[c.status] = (sc[c.status] || 0) + 1));
  const last30 = Array.from({ length: 10 }, (_, i) => 9 - i).map((dd) => ({ d: new Date(Date.now() - dd * 864e5).toLocaleDateString("en-IN", { day: "numeric", month: "short" }), c: mine.filter((c) => Math.floor((Date.now() - c.createdAt) / 864e5) === dd).length }));
  const dist = [1, 2, 3, 4, 5].map((b) => mine.flatMap((c) => c.ratings).filter((r) => Math.floor((r.q + r.t + r.s) / 3) === b).length);
  return `<h1 style="font-size:26px;font-weight:800;margin:0 0 4px">🧑‍💼 Representative Dashboard</h1>
  <p class="sub" style="color:var(--muted);font-size:14px;margin:0 0 18px">${ward ? `Ward ${ward.number} — ${ward.name}, ${ward.city}. Manage complaints, post official responses and upload evidence.` : "No ward assigned yet."}</p>
  <div class="kpis">
    ${kpi("Total Complaints", p.total, "📥")}${kpi("New", sc.submitted || 0, "🆕")}${kpi("Pending", p.pending, "⏳")}${kpi("In Progress", sc.in_progress || 0, "🔧")}
    ${kpi("Resolved", p.resolved, "✅")}${kpi("Avg Resolution", p.avgDays != null ? p.avgDays + "d" : "—", "⏱️")}${kpi("Satisfaction", p.avgRating != null ? p.avgRating.toFixed(1) + "★" : "—", "⭐", p.ratingCount + " ratings")}
    ${kpi("Performance Score", p.eligible ? p.score + "/100" : "N/A", "🏆", p.eligible ? "Ranked on leaderboard" : "Insufficient data")}
  </div>
  <div class="grid" style="grid-template-columns:2fr 1fr;gap:20px">
    <div>
      <div class="card mb"><h3 class="panel-title">📊 Complaints received (last 10 days)</h3><div class="chartbox">${barChart(last30.map((x) => x.d), last30.map((x) => x.c))}</div></div>
      <div class="card mb"><h3 class="panel-title">📊 By status</h3><div class="chartbox row" style="justify-content:center;gap:20px">${donut(Object.entries(STATUS).filter(([k]) => sc[k]).map(([k, v]) => ({ v, color: STATUS[k].color })), null)}
        <div class="small">${Object.entries(STATUS).filter(([k]) => sc[k]).map(([k, v]) => `<div class="row" style="gap:6px;margin-bottom:4px"><span class="dot" style="width:9px;height:9px;border-radius:50%;background:${STATUS[k].color}"></span>${STATUS[k].label}: <b>${v}</b></div>`).join("")}</div></div></div>
      <div class="card mb"><h3 class="panel-title">⭐ Rating distribution</h3><div class="chartbox">${barChart(["1★", "2★", "3★", "4★", "5★"], dist, "#3b82f6", 140)}</div></div>
      <div class="card"><h3 class="panel-title">📥 Complaints in Your Ward</h3>
        ${mine.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>ID</th><th>Issue</th><th>Status</th><th>👍/💬/⭐</th><th>Filed</th></tr></thead><tbody>
        ${mine.map((c) => `<tr><td class="mono" style="color:var(--brand-600);font-weight:700"><a href="#/complaint/${c.id}">${c.code}</a></td><td><a href="#/complaint/${c.id}" style="font-weight:600">${esc(c.title)}</a></td><td>${badge(c.status)}</td><td class="small">${c.votes.length}/${c.comments.length}/${avgRating(c) != null ? avgRating(c).toFixed(1) + "★" : "—"}</td><td class="small muted">${timeAgo(c.createdAt)}</td></tr>`).join("")}
        </tbody></table></div>` : `<div class="empty"><div class="ic">📭</div><h3>No complaints in your ward yet</h3></div>`}
      </div>
    </div>
    <div>
      <div class="card mb"><h3 class="panel-title">🏆 Performance Score</h3>
        ${!p.eligible ? `<div class="alert info">${p.ratingCount}/5 ratings, ${p.total}/3 complaints — score shown publicly once enough data exists.</div>` : ""}
        <div class="row" style="gap:16px;margin-bottom:14px"><div class="score-ring">${p.eligible ? p.score : "—"}<small>/ 100</small></div>
        <p class="small muted" style="flex:1;margin:0"><b>Transparent algorithm</b><br/>Score = Satisfaction×.35 + Resolution×.25 + Speed×.15 + Quality×.15 + Reopening×.10 (each 0–100).</p></div>
        ${scoreBars(p)}</div>
      <div class="card"><h3 class="panel-title">🔒 Your Permissions</h3><ul class="small muted" style="line-height:2;margin:0;padding-left:18px"><li>✅ Respond to complaints in your ward</li><li>✅ Update status along the workflow</li><li>✅ Post official responses</li><li>❌ Delete complaints or edit ratings</li><li>❌ Access other wards' data</li></ul></div>
    </div>
  </div>
  <style>@media(max-width:900px){.grid{grid-template-columns:1fr!important}}</style>`;
}

function leaderboard() {
  return USERS.filter((u) => u.role === "representative").map((rep) => {
    const p = performanceOf(rep.id); const w = WARDS.find((x) => x.id === rep.wardId);
    return { rep: { ...rep, ward: w }, p };
  }).sort((a, b) => (b.p.eligible - a.p.eligible) || b.p.score - a.p.score)
    .map((e, i, arr) => ({ ...e, rank: e.p.eligible ? arr.filter((x) => x.p.eligible).sort((a, b) => b.p.score - a.p.score).findIndex((x) => x.rep.id === e.rep.id) + 1 : null }));
}
function leaderRow(e, compact = false) {
  const w = e.rep.ward; const pct = Math.min(100, e.p.score);
  return `<a class="leader-row" href="#/profile/${e.rep.id}">
    <div class="rank">${e.rank ? ["🥇", "🥈", "🥉"][e.rank - 1] || "#" + e.rank : "—"}</div>
    ${avatar(e.rep.name, "md")}
    <div class="info"><b>${esc(e.rep.name)}</b> ${e.rep.verified ? '<span class="verified">✔ Verified</span>' : '<span class="unverified">Pending</span>'}
      ${!e.p.eligible ? ' <span class="badge" style="background:#f1f5f9;color:#64748b">Insufficient data — not ranked</span>' : ""}
      <div class="small muted">${w ? `Ward ${w.number} — ${w.name}, ${w.city}` : "No ward"}</div>
      <div class="small muted mt" style="margin-top:6px">📥 ${e.p.total} complaints · ✅ ${e.p.resolved} resolved (${e.p.total ? Math.round(e.p.resolved / e.p.total * 100) : 0}%) · ⏱️ ${e.p.avgDays != null ? e.p.avgDays + "d avg" : "—"} · <span class="stars">${e.p.avgRating != null ? stars(e.p.avgRating) + " " + e.p.avgRating.toFixed(1) : "no ratings"}</span></div>
    </div>
    <div class="scorebox">${e.rank ? `<div class="row between"><b style="font-size:24px;color:var(--brand-600)">${e.p.score}</b><span class="small muted">/ 100</span></div><div class="sbar"><div class="track"><div class="fill" style="width:${pct}%"></div></div></div>` : `<div class="small muted" style="background:#f8fafc;border-radius:10px;padding:8px;text-align:center">Score hidden until enough ratings (${e.p.ratingCount}/5) & complaints (${e.p.total}/3)</div>`}</div>
  </a>`;
}
function viewLeaderboard() {
  const f = state.lbFilters || (state.lbFilters = { city: "", period: "all", minScore: "" });
  let items = leaderboard();
  if (f.city) items = items.filter((e) => e.rep.ward?.city === f.city);
  if (f.minScore === "80") items = items.filter((e) => e.p.score >= 80);
  else if (f.minScore === "60") items = items.filter((e) => e.p.score >= 60 && e.p.score < 80);
  else if (f.minScore === "low") items = items.filter((e) => e.p.score < 40);
  return `<h1 style="font-size:26px;font-weight:800;margin:0 0 4px">🏆 Nagarsevak Performance Leaderboard</h1>
  <p class="sub" style="color:var(--muted);font-size:14px;margin:0 0 18px">Ranked by the transparent 0–100 algorithm. Representatives with insufficient data are never ranked.</p>
  <div class="card filters">
    <select id="lb-city"><option value="">All cities</option>${CITIES.map((c) => `<option ${f.city === c ? "selected" : ""}>${c}</option>`).join("")}</select>
    <select id="lb-score"><option value="">Any score</option><option value="80" ${f.minScore === "80" ? "selected" : ""}>Score ≥ 80</option><option value="60" ${f.minScore === "60" ? "selected" : ""}>Score 60–79</option><option value="low" ${f.minScore === "low" ? "selected" : ""}>Score < 40</option></select>
  </div>
  ${items.length ? items.map((e) => leaderRow(e)).join("") : `<div class="empty"><div class="ic">🏆</div><h3>No representatives to show</h3></div>`}`;
}
function bindLeaderboard() {
  const f = state.lbFilters;
  $("#lb-city").onchange = (e) => { f.city = e.target.value; render(); };
  $("#lb-score").onchange = (e) => { f.minScore = e.target.value; render(); };
}

function viewProfile(id) {
  const rep = USERS.find((u) => u.id === id && u.role === "representative");
  if (!rep) return `<div class="empty"><div class="ic">🔍</div><h3>Representative not found</h3></div>`;
  const w = WARDS.find((x) => x.id === rep.wardId); const p = performanceOf(rep.id);
  const works = COMPLAINTS.filter((c) => c.repId === id && ["resolved", "citizen_verification", "closed"].includes(c.status)).sort((a, b) => (b.resolvedAt || 0) - (a.resolvedAt || 0));
  const feedback = COMPLAINTS.filter((c) => c.repId === id).flatMap((c) => c.ratings.map((r) => ({ ...r, code: c.code, title: c.title }))).sort((a, b) => b.at - a.at).slice(0, 12);
  const months = Array.from({ length: 8 }, (_, i) => { const dt = new Date(); dt.setMonth(dt.getMonth() - (7 - i)); return dt.toLocaleString("en-IN", { month: "short", year: "numeric" }); });
  const hist = months.map((m, i) => ({ m, s: i >= 5 ? Math.round(p.score - (7 - i) * 4 + Math.random() * 4) : null }));
  return `<div class="card" style="background:var(--navy-950);color:#fff;border:0;border-radius:24px;padding:28px;margin-bottom:20px">
    <div class="row" style="gap:20px;flex-wrap:wrap">
      ${avatar(rep.name, "lg")}
      <div style="flex:1;min-width:240px"><div class="row" style="gap:10px"><h1 style="margin:0;font-size:26px">${esc(rep.name)}</h1>${rep.verified ? '<span class="verified">✔ Verified Nagarsevak</span>' : '<span class="unverified">Verification pending</span>'}</div>
      <p class="small" style="color:#cbd5e1;margin:6px 0 0">${w ? `Ward ${w.number} — ${w.name}, ${w.city}` : "No ward"} ${rep.tenure ? `· In office since ${new Date(rep.tenure).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}` : ""}</p>
      ${rep.bio ? `<p class="small" style="color:#94a3b8;margin:8px 0 0">${esc(rep.bio)}</p>` : ""}</div>
      <div style="text-align:center"><b style="font-size:34px;color:var(--brand-400)">${p.eligible ? p.score : "N/A"}</b><div class="small" style="color:#94a3b8;text-transform:uppercase;font-size:10px;font-weight:800">Performance / 100</div>
      <div class="mt"><span class="stars">${p.avgRating != null ? stars(p.avgRating) : "☆☆☆☆☆"}</span> <span class="small">${p.avgRating != null ? p.avgRating.toFixed(1) : ""}</span></div>
      <div class="small" style="color:#94a3b8">${p.ratingCount} citizen ratings</div>
      <button class="btn btn-brand sm mt no-print" id="pdf-btn">📄 Print / Save PDF Report</button></div>
    </div></div>
  <div class="kpis">${kpi("Total Complaints", p.total, "📥")}${kpi("Resolved", p.resolved, "✅")}${kpi("Pending", p.pending, "⏳")}${kpi("Avg Resolution", p.avgDays != null ? p.avgDays + "d" : "—", "⏱️")}</div>
  <div class="grid" style="grid-template-columns:2fr 1fr;gap:20px">
    <div>
      <div class="card mb"><h3 class="panel-title">✅ Completed Development Work</h3>
        ${works.length ? `<div class="grid g2">${works.map(complaintCard).join("")}</div>` : `<div class="empty"><div class="ic">📭</div><h3>No verified completed work yet</h3></div>`}</div>
      <div class="card mb"><h3 class="panel-title">💬 Citizen Feedback (anonymous)</h3>
        ${feedback.length ? feedback.map((f) => `<div class="comment"><div class="row between"><span><span class="stars">${stars((f.q + f.t + f.s) / 3)}</span> <b>${((f.q + f.t + f.s) / 3).toFixed(1)}</b></span><span class="mono small" style="color:var(--brand-600);font-weight:700">${f.code}</span></div>
        <div class="small bold mt">${esc(f.title)}</div>${f.review ? `<p style="margin:6px 0 0;font-size:13px;font-style:italic">“${esc(f.review)}”</p>` : ""}<div class="small muted">${timeAgo(f.at)}</div></div>`).join("") : `<p class="small muted">No written feedback yet.</p>`}</div>
    </div>
    <div>
      <div class="card mb"><h3 class="panel-title">📈 Score History</h3><div class="chartbox">${barChart(hist.map((h) => h.m), hist.map((h) => h.s || 0), "#f59e0b", 150)}</div><p class="small muted mt">Monthly cumulative score; months without enough data are gaps.</p></div>
      <div class="card"><h3 class="panel-title">🧮 Score Methodology</h3>${scoreBars(p)}
        <div class="alert info">⚖️ Factual platform records only — no political endorsement. Minimum sample: 5 ratings & 3 complaints before ranking.</div></div>
    </div>
  </div>
  <style>@media(max-width:900px){.grid{grid-template-columns:1fr!important}}</style>`;
}
function bindProfile() { const b = $("#pdf-btn"); if (b) b.onclick = () => window.print(); }

function viewAdmin() {
  const t = state.adminTab;
  const tabs = [["overview", "📊 Overview"], ["wards", "🗺️ Wards"], ["reps", "🧑‍💼 Reps"], ["users", "🙋 Citizens"], ["complaints", "📢 Complaints"], ["reports", "🚩 Reports"], ["categories", "🏷️ Categories"], ["audit", "📜 Audit"]];
  let body = "";
  if (t === "overview") {
    const pending = COMPLAINTS.filter((c) => ["submitted", "under_review", "in_progress", "reopened"].includes(c.status)).length;
    const resolved = COMPLAINTS.filter((c) => ["resolved", "citizen_verification", "closed"].includes(c.status)).length;
    const byCat = {}; COMPLAINTS.forEach((c) => (byCat[c.cat] = (byCat[c.cat] || 0) + 1));
    const byCity = {}; COMPLAINTS.forEach((c) => { const ct = wardOf(c).city; byCity[ct] = (byCity[ct] || 0) + 1; });
    const days = Array.from({ length: 10 }, (_, i) => 9 - i).map((dd) => ({ d: new Date(Date.now() - dd * 864e5).toLocaleDateString("en-IN", { day: "numeric", month: "short" }), c: COMPLAINTS.filter((c) => Math.floor((Date.now() - c.createdAt) / 864e5) === dd).length }));
    body = `<div class="kpis">${kpi("Citizens", USERS.filter((u) => u.role === "citizen").length, "🙋")}${kpi("Representatives", USERS.filter((u) => u.role === "representative").length, "🧑‍💼")}${kpi("Wards", WARDS.length, "🗺️")}${kpi("Total Complaints", COMPLAINTS.length, "📢")}${kpi("Pending", pending, "⏳")}${kpi("Resolved", resolved, "✅")}${kpi("Open Reports", REPORTS.filter((r) => r.status === "open").length, "🚩")}${kpi("Ratings", COMPLAINTS.reduce((a, c) => a + c.ratings.length, 0), "⭐")}</div>
      <div class="grid g2">
        <div class="card"><h3 class="panel-title">📈 Complaints per day</h3><div class="chartbox">${barChart(days.map((x) => x.d), days.map((x) => x.c))}</div></div>
        <div class="card"><h3 class="panel-title">🏷️ By category</h3><div class="chartbox">${barChart(Object.keys(byCat).map((k) => catOf({ cat: k }).icon), Object.values(byCat), "#3b82f6")}</div></div>
        <div class="card"><h3 class="panel-title">🏙️ By city</h3><div class="chartbox row" style="justify-content:center">${donut(Object.entries(byCity).map(([k, v]) => ({ v, color: ["#f59e0b", "#3b82f6", "#22c55e", "#8b5cf6"][CITIES.indexOf(k) % 4] })))}</div></div>
        <div class="card"><h3 class="panel-title">📜 Recent audit</h3>${AUDIT.slice(0, 8).map((a) => `<div class="comment"><b class="small">${esc(a.action)}</b> <span class="small muted">by ${esc(a.actor)} (${a.role})</span><div class="small muted">${timeAgo(a.at)}</div></div>`).join("")}</div>
      </div>`;
  } else if (t === "wards") {
    body = `<div class="grid" style="grid-template-columns:1fr 2fr;gap:20px">
      <div class="card"><h3 class="panel-title">➕ Create Ward</h3><div class="field"><input id="w-name" placeholder="Ward name" /></div><div class="field"><input id="w-num" placeholder="Number" /></div><div class="field"><select id="w-city">${CITIES.map((c) => `<option>${c}</option>`).join("")}</select></div><button class="btn btn-navy sm" id="w-add" style="width:100%">Create Ward</button></div>
      <div class="card"><h3 class="panel-title">🗺️ All Wards</h3><div class="table-wrap"><table class="tbl"><thead><tr><th>Ward</th><th>City</th><th>Nagarsevak</th><th>Reassign</th></tr></thead><tbody>
      ${WARDS.map((w) => { const rep = USERS.find((u) => u.id === w.repId); return `<tr><td><b>W${w.number} · ${esc(w.name)}</b></td><td class="muted">${w.city}</td><td>${rep ? esc(rep.name) + (rep.verified ? " ✔" : " (unverified)") : "—"}</td><td><select class="rep-sel" data-ward="${w.id}" style="width:auto;padding:6px 8px"><option value="">—</option>${USERS.filter((u) => u.role === "representative").map((r) => `<option value="${r.id}" ${r.id === w.repId ? "selected" : ""}>${esc(r.name)}</option>`).join("")}</select></td></tr>`; }).join("")}
      </tbody></table></div></div></div><style>@media(max-width:900px){.grid{grid-template-columns:1fr!important}}</style>`;
  } else if (t === "reps") {
    const reps = USERS.filter((u) => u.role === "representative");
    body = `<div class="grid" style="grid-template-columns:1fr 2fr;gap:20px">
      <div class="card"><h3 class="panel-title">➕ Add Representative</h3>
        <div class="field"><input id="n-name" placeholder="Full name" /></div><div class="field"><input id="n-email" placeholder="Email" /></div><div class="field"><input id="n-pass" type="password" placeholder="Password (min 8)" /></div>
        <div class="field"><select id="n-ward"><option value="">Ward (optional)…</option>${WARDS.map((w) => `<option value="${w.id}">W${w.number} ${w.name}, ${w.city}</option>`).join("")}</select></div>
        <button class="btn btn-navy sm" id="n-add" style="width:100%">Create Representative</button></div>
      <div class="card"><h3 class="panel-title">🧑‍💼 Representatives</h3>
      ${reps.map((r) => { const w = WARDS.find((x) => x.id === r.wardId); return `<div class="comment row" style="justify-content:space-between"><span class="row" style="gap:10px">${avatar(r.name, "sm")}<span><b class="small">${esc(r.name)}</b> ${r.verified ? '<span class="verified">✔</span>' : '<span class="unverified">pending</span>'}<br/><span class="small muted">${esc(r.email)} · ${w ? "W" + w.number + " " + w.name : "no ward"}</span></span></span>
      <span class="row"><a class="btn btn-ghost sm" href="#/profile/${r.id}">Profile</a><button class="btn btn-ghost sm ver-btn" data-id="${r.id}">${r.verified ? "Unverify" : "✔ Verify"}</button></span></div>`; }).join("")}</div></div>
      <style>@media(max-width:900px){.grid{grid-template-columns:1fr!important}}</style>`;
  } else if (t === "users") {
    const citizens = USERS.filter((u) => u.role === "citizen");
    body = `<div class="card"><h3 class="panel-title">🙋 Registered Citizens (${citizens.length})</h3><div class="table-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Email</th><th>Complaints</th><th>Joined demo</th></tr></thead><tbody>
    ${citizens.map((u) => `<tr><td><b>${esc(u.name)}</b></td><td class="muted">${esc(u.email)}</td><td>${COMPLAINTS.filter((c) => c.reporterId === u.id).length}</td><td class="small muted">sample</td></tr>`).join("")}</tbody></table></div></div>`;
  } else if (t === "complaints") {
    body = `<div class="card"><h3 class="panel-title">📢 All Complaints — moderation</h3><div class="table-wrap"><table class="tbl"><thead><tr><th>ID</th><th>Title</th><th>Ward</th><th>Status</th><th>Action</th></tr></thead><tbody>
    ${COMPLAINTS.map((c) => `<tr ${c.hidden ? 'style="opacity:.5"' : ""}><td class="mono" style="color:var(--brand-600);font-weight:700"><a href="#/complaint/${c.id}">${c.code}</a></td><td><b>${esc(c.title)}</b></td><td class="small muted">W${wardOf(c).number} ${wardOf(c).city}</td><td>${badge(c.status)}</td><td><button class="btn btn-ghost sm hide-btn" data-id="${c.id}">${c.hidden ? "Restore" : "Hide"}</button></td></tr>`).join("")}
    </tbody></table></div></div>`;
  } else if (t === "reports") {
    body = `<div class="card"><h3 class="panel-title">🚩 Reported Content</h3>
    ${REPORTS.length ? REPORTS.map((r) => { const rep = userOf(r.reporter); return `<div class="comment"><div class="row between"><span class="badge" style="background:#fef2f2;color:#dc2626">${r.type}</span><span class="small muted">by ${rep ? esc(rep.name) : "?"} · ${timeAgo(r.at)} · <b>${r.status}</b></span></div>
      <p style="margin:8px 0 0;font-size:14px">${esc(r.reason)}</p>
      ${r.status === "open" ? `<div class="row mt"><button class="btn btn-navy sm act-btn" data-id="${r.id}" data-act="resolve">Mark reviewed</button><button class="btn btn-ghost sm act-btn" data-id="${r.id}" data-act="dismiss">Dismiss</button></div>` : ""}</div>`; }).join("") : `<div class="empty"><div class="ic">✅</div><h3>Nothing to review</h3></div>`}</div>`;
  } else if (t === "categories") {
    body = `<div class="grid" style="grid-template-columns:1fr 2fr;gap:20px">
      <div class="card"><h3 class="panel-title">➕ Add Category</h3><div class="field"><input id="ct-name" placeholder="Category name" /></div><div class="field"><input id="ct-icon" placeholder="Icon emoji" maxlength="4" value="🛠️" /></div><button class="btn btn-navy sm" id="ct-add" style="width:100%">Create</button></div>
      <div class="card"><h3 class="panel-title">🏷️ Categories</h3>${allCats().map((c) => `<div class="comment row between"><span><span style="font-size:20px">${c.icon}</span> <b class="small">${esc(c.name)}</b></span>${c.custom ? "" : ""}</div>`).join("")}</div></div>
      <style>@media(max-width:900px){.grid{grid-template-columns:1fr!important}}</style>`;
  } else {
    body = `<div class="card"><h3 class="panel-title">📜 Audit Trail</h3>${AUDIT.map((a) => `<div class="comment"><b class="small">${esc(a.action)}</b> <span class="small muted">${esc(a.actor)} (${a.role}) · ${timeAgo(a.at)}</span></div>`).join("")}</div>`;
  }
  return `<h1 style="font-size:26px;font-weight:800;margin:0 0 4px">🛡️ Administrator Panel</h1>
  <p class="sub" style="color:var(--muted);font-size:14px;margin:0 0 18px">Manage wards, verify representatives, moderate content and inspect the audit trail.</p>
  <div class="tabs">${tabs.map(([id, l]) => `<button data-tab="${id}" class="${t === id ? "active" : ""}">${l}</button>`).join("")}</div>
  <div id="admin-body">${body}</div>`;
}
function bindAdmin() {
  $$(".tabs button").forEach((b) => (b.onclick = () => { state.adminTab = b.dataset.tab; render(); }));
  const wa = $("#w-add"); if (wa) wa.onclick = () => { const name = $("#w-name").value.trim(), num = $("#w-num").value.trim(), city = $("#w-city").value; if (!name || !num) return toast("Name and number required"); WARDS.push({ id: "w" + Date.now(), number: num, name, city, repId: null }); AUDIT.unshift({ action: "ward.created", actor: state.user.name, role: "admin", at: new Date() }); toast("Ward created"); render(); };
  $$(".rep-sel").forEach((s) => (s.onchange = () => { const w = WARDS.find((x) => x.id === s.dataset.ward); w.repId = s.value || null; const r = USERS.find((u) => u.id === s.value); if (r) r.wardId = w.id; AUDIT.unshift({ action: "ward.updated", actor: state.user.name, role: "admin", at: new Date() }); toast("Representative assigned"); render(); }));
  const na = $("#n-add"); if (na) na.onclick = () => { const name = $("#n-name").value.trim(), email = $("#n-email").value.trim().toLowerCase(), pass = $("#n-pass").value, wardId = $("#n-ward").value; if (!name || pass.length < 8) return toast("Name + password (min 8) required"); if (USERS.some((u) => u.email === email)) return toast("Email exists"); const u = { id: "u-" + Date.now(), name, email, password: pass, role: "representative", wardId: wardId || null, verified: false, tenure: new Date().toISOString().slice(0, 10) }; USERS.push(u); if (wardId) WARDS.find((w) => w.id === wardId).repId = u.id; AUDIT.unshift({ action: "representative.created", actor: state.user.name, role: "admin", at: new Date() }); toast("Representative created (unverified)"); render(); };
  $$(".ver-btn").forEach((b) => (b.onclick = () => { const u = USERS.find((x) => x.id === b.dataset.id); u.verified = !u.verified; AUDIT.unshift({ action: "representative.updated", actor: state.user.name, role: "admin", at: new Date() }); toast(u.verified ? "Verified" : "Unverified"); render(); }));
  $$(".hide-btn").forEach((b) => (b.onclick = () => { const c = COMPLAINTS.find((x) => x.id === b.dataset.id); c.hidden = !c.hidden; AUDIT.unshift({ action: c.hidden ? "complaint.hidden" : "complaint.unhidden", actor: state.user.name, role: "admin", at: new Date() }); toast(c.hidden ? "Hidden from public feed" : "Restored"); render(); }));
  $$(".act-btn").forEach((b) => (b.onclick = () => { const r = REPORTS.find((x) => x.id === b.dataset.id); r.status = b.dataset.act === "dismiss" ? "dismissed" : "resolved"; AUDIT.unshift({ action: "report." + r.status, actor: state.user.name, role: "admin", at: new Date() }); toast("Report " + r.status); render(); }));
  const ca = $("#ct-add"); if (ca) ca.onclick = () => { const name = $("#ct-name").value.trim(); if (!name) return; CUSTOM_CATS.push({ id: "x" + Date.now(), name, icon: $("#ct-icon").value || "🛠️", custom: true }); AUDIT.unshift({ action: "category.created", actor: state.user.name, role: "admin", at: new Date() }); toast("Category created"); render(); };
}

/* ------------------------------ router ------------------------------ */
const routes = [
  [/^#\/?$/, () => viewHome()],
  [/^#\/login$/, () => viewLogin(), bindLogin],
  [/^#\/register$/, () => viewRegister(), bindRegister],
  [/^#\/feed/, () => viewFeed(), bindFeed],
  [/^#\/complaint\/(.+)$/, (m) => viewComplaint(m[1]), bindComplaint],
  [/^#\/report$/, () => viewReport(), bindReport],
  [/^#\/dashboard$/, () => viewDashboard()],
  [/^#\/rep$/, () => viewRep()],
  [/^#\/leaderboard$/, () => viewLeaderboard(), bindLeaderboard],
  [/^#\/profile\/(.+)$/, (m) => viewProfile(m[1]), bindProfile],
  [/^#\/admin$/, () => viewAdmin(), bindAdmin],
];
function render() {
  const hash = location.hash || "#/";
  // query params like #/feed?cat=roads
  const [path, qs] = hash.split("?");
  if (qs) { const p = new URLSearchParams(qs); if (p.get("cat")) state.filters.cat = p.get("cat"); }
  const u = state.user;
  if ((path === "#/dashboard" || path === "#/report") && (!u || u.role !== "citizen")) { location.hash = "#/login"; return; }
  if (path === "#/rep" && (!u || u.role !== "representative")) { location.hash = "#/login"; return; }
  if (path === "#/admin" && (!u || u.role !== "admin")) { location.hash = "#/login"; return; }
  if ((path === "#/login" || path === "#/register") && u) { location.hash = u.role === "admin" ? "#/admin" : u.role === "representative" ? "#/rep" : "#/dashboard"; return; }
  state.page = 1;
  let matched = routes.find(([re]) => re.test(path));
  const app = $("#app");
  if (!matched) { app.innerHTML = `<div class="empty"><div class="ic">404</div><h3>Page not found</h3><p><a href="#/">Go home</a></p></div>`; renderNav(); return; }
  app.innerHTML = matched[1](matched[0].exec(path));
  if (matched[2]) matched[2](matched[0].exec(path));
  renderNav();
  window.scrollTo({ top: 0 });
}
window.addEventListener("hashchange", render);
$("#year").textContent = new Date().getFullYear();
render();
