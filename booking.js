// Booking rules for School Trip Seat Booking.
// Pure functions: they never change the trip they get, they return a new one.
// Works in the browser (window.Booking) and in Node (require) for the tests.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Booking = factory();
})(typeof self !== "undefined" ? self : this, function () {
  function createTrip({ id, name, date, seats }) {
    if (!id || !name) throw new Error("A trip needs an id and a name");
    if (!Number.isInteger(seats) || seats < 1) throw new Error("Seats must be a whole number of 1 or more");
    return { id, name, date: date || "", seats, booked: [], waiting: [] };
  }

  function seatsLeft(trip) {
    return trip.seats - trip.booked.length;
  }

  function findStudent(trip, studentId) {
    const id = String(studentId).trim();
    if (trip.booked.some((s) => s.id === id)) return "booked";
    if (trip.waiting.some((s) => s.id === id)) return "waiting";
    return null;
  }

  // Book a seat. If the bus is full the student goes on the waiting list.
  // Returns { status, trip } where status is:
  //   "booked" | "waiting" | "already-booked" | "already-waiting" | "invalid"
  function book(trip, student) {
    const name = String(student.name || "").trim();
    const id = String(student.id || "").trim();
    const className = String(student.className || "").trim();
    if (!name || !id) return { status: "invalid", trip };

    const where = findStudent(trip, id);
    if (where === "booked") return { status: "already-booked", trip };
    if (where === "waiting") return { status: "already-waiting", trip };

    const entry = { id, name, className };
    if (seatsLeft(trip) > 0) {
      return { status: "booked", trip: { ...trip, booked: [...trip.booked, entry] } };
    }
    return { status: "waiting", trip: { ...trip, waiting: [...trip.waiting, entry] } };
  }

  // Cancel a booking (or a waiting-list place).
  // When a booked seat is freed, the first student on the waiting list gets it.
  // Returns { status, trip, promoted } where status is "cancelled" | "not-found".
  function cancel(trip, studentId) {
    const id = String(studentId).trim();
    if (trip.waiting.some((s) => s.id === id)) {
      return { status: "cancelled", promoted: null, trip: { ...trip, waiting: trip.waiting.filter((s) => s.id !== id) } };
    }
    if (!trip.booked.some((s) => s.id === id)) return { status: "not-found", promoted: null, trip };

    let booked = trip.booked.filter((s) => s.id !== id);
    let waiting = trip.waiting;
    let promoted = null;
    if (waiting.length > 0) {
      promoted = waiting[0];
      booked = [...booked, promoted];
      waiting = waiting.slice(1);
    }
    return { status: "cancelled", promoted, trip: { ...trip, booked, waiting } };
  }

  // Passenger list as CSV text (for the teacher / bus supervisor).
  function toCSV(trip) {
    const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    const rows = [["#", "Student ID", "Name", "Class", "Status"]];
    trip.booked.forEach((s, i) => rows.push([i + 1, s.id, s.name, s.className, "Booked"]));
    trip.waiting.forEach((s, i) => rows.push([i + 1, s.id, s.name, s.className, "Waiting list"]));
    return rows.map((r) => r.map(esc).join(",")).join("\n");
  }

  return { createTrip, seatsLeft, findStudent, book, cancel, toCSV };
});
