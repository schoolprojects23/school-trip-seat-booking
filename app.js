// Screen logic for School Trip Seat Booking. Rules live in booking.js.
const STORAGE_KEY = "school-trip-booking-v1";
const DEFAULT_TRIPS = [
  { id: "museum", name: "Science Museum", date: "2027-01-14", seats: 30 },
  { id: "techpark", name: "Tech Park tour", date: "2027-02-04", seats: 25 },
  { id: "robotics", name: "Robotics Lab visit", date: "2027-02-18", seats: 4 },
];

let trips = load();
let currentId = null;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length) return saved;
  } catch (e) { /* storage blocked or empty: start fresh */ }
  return DEFAULT_TRIPS.map(Booking.createTrip);
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(trips)); } catch (e) { /* ignore */ }
}

function currentTrip() { return trips.find((t) => t.id === currentId); }

function replaceTrip(updated) {
  trips = trips.map((t) => (t.id === updated.id ? updated : t));
  save();
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  children.forEach((c) => node.append(c));
  return node;
}

function renderTrips() {
  const box = document.getElementById("trips");
  box.innerHTML = "";
  trips.forEach((t) => {
    const left = Booking.seatsLeft(t);
    const pct = Math.round((t.booked.length / t.seats) * 100);
    const card = el("button", { type: "button", className: "card trip" + (left === 0 ? " full" : "") + (t.id === currentId ? " active" : "") },
      el("strong", { textContent: t.name }),
      el("small", { textContent: t.date ? new Date(t.date).toDateString() : "" }),
      el("div", { className: "bar" }, el("span", { style: `width:${pct}%` })),
      el("div", { className: "left", textContent: left === 0 ? `Full — waiting list: ${t.waiting.length}` : `${left} of ${t.seats} seats left` }));
    card.addEventListener("click", () => { currentId = t.id; render(); });
    box.append(card);
  });
}

function renderList(id, people, countId) {
  const list = document.getElementById(id);
  list.innerHTML = "";
  document.getElementById(countId).textContent = people.length;
  if (!people.length) list.append(el("li", { className: "empty", textContent: "Nobody yet" }));
  people.forEach((s) => {
    const btn = el("button", { type: "button", className: "link", textContent: "Cancel" });
    btn.addEventListener("click", () => onCancel(s));
    list.append(el("li", {}, el("span", { className: "who" }, `${s.name} `, el("small", { textContent: `(${s.id}${s.className ? ", " + s.className : ""})` })), btn));
  });
}

function render() {
  renderTrips();
  const trip = currentTrip();
  document.getElementById("trip-panel").hidden = !trip;
  if (!trip) return;
  document.getElementById("trip-title").textContent = trip.name;
  renderList("booked", trip.booked, "booked-count");
  renderList("waiting", trip.waiting, "waiting-count");
}

function say(text, kind) {
  const m = document.getElementById("message");
  m.textContent = text;
  m.className = "message " + kind;
}

function onBook(event) {
  event.preventDefault();
  const student = {
    name: document.getElementById("name").value,
    id: document.getElementById("sid").value,
    className: document.getElementById("cls").value,
  };
  const result = Booking.book(currentTrip(), student);
  const messages = {
    booked: [`Seat booked for ${student.name.trim()}.`, "ok"],
    waiting: [`The bus is full. ${student.name.trim()} is on the waiting list.`, "warn"],
    "already-booked": ["This student ID already has a seat on this trip.", "err"],
    "already-waiting": ["This student ID is already on the waiting list.", "err"],
    invalid: ["Please enter the student name and student ID.", "err"],
  };
  say(...messages[result.status]);
  if (result.status === "booked" || result.status === "waiting") {
    replaceTrip(result.trip);
    event.target.reset();
  }
  render();
}

function onCancel(student) {
  if (!confirm(`Cancel ${student.name}'s place?`)) return;
  const result = Booking.cancel(currentTrip(), student.id);
  if (result.status !== "cancelled") return;
  replaceTrip(result.trip);
  say(result.promoted ? `Cancelled. ${result.promoted.name} moved from the waiting list to a seat.` : "Cancelled.", "ok");
  render();
}

function onExport() {
  const trip = currentTrip();
  const blob = new Blob(["\ufeff" + Booking.toCSV(trip)], { type: "text/csv" });
  const a = el("a", { href: URL.createObjectURL(blob), download: `${trip.id}-passengers.csv` });
  a.click();
  URL.revokeObjectURL(a.href);
}

function onReset() {
  if (!confirm("Delete all bookings and start again?")) return;
  trips = DEFAULT_TRIPS.map(Booking.createTrip);
  save();
  say("Demo data reset.", "ok");
  render();
}

document.getElementById("book-form").addEventListener("submit", onBook);
document.getElementById("export").addEventListener("click", onExport);
document.getElementById("reset").addEventListener("click", onReset);
render();
