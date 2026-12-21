// Run with: node --test
const test = require("node:test");
const assert = require("node:assert");
const { createTrip, seatsLeft, book, cancel, toCSV } = require("../booking.js");

const sara = { id: "1001", name: "Sara", className: "2/1" };
const omar = { id: "1002", name: "Omar", className: "2/2" };
const lina = { id: "1003", name: "Lina", className: "2/3" };

test("booking a seat lowers the seats left by one", () => {
  const trip = createTrip({ id: "t1", name: "Science Museum", seats: 2 });
  const r = book(trip, sara);
  assert.strictEqual(r.status, "booked");
  assert.strictEqual(seatsLeft(r.trip), 1);
  assert.strictEqual(seatsLeft(trip), 2, "the original trip is not changed");
});

test("a student cannot book the same trip twice", () => {
  let trip = createTrip({ id: "t1", name: "Science Museum", seats: 2 });
  trip = book(trip, sara).trip;
  const r = book(trip, { ...sara, name: "Sara again" });
  assert.strictEqual(r.status, "already-booked");
  assert.strictEqual(r.trip.booked.length, 1);
});

test("when the bus is full the student goes on the waiting list", () => {
  let trip = createTrip({ id: "t1", name: "Science Museum", seats: 1 });
  trip = book(trip, sara).trip;
  const r = book(trip, omar);
  assert.strictEqual(r.status, "waiting");
  assert.strictEqual(r.trip.booked.length, 1, "never more students than seats");
  assert.deepStrictEqual(r.trip.waiting.map((s) => s.id), ["1002"]);
});

test("cancelling a seat gives it to the first student on the waiting list", () => {
  let trip = createTrip({ id: "t1", name: "Science Museum", seats: 1 });
  trip = book(trip, sara).trip;
  trip = book(trip, omar).trip;
  trip = book(trip, lina).trip;
  const r = cancel(trip, "1001");
  assert.strictEqual(r.status, "cancelled");
  assert.strictEqual(r.promoted.id, "1002");
  assert.deepStrictEqual(r.trip.booked.map((s) => s.id), ["1002"]);
  assert.deepStrictEqual(r.trip.waiting.map((s) => s.id), ["1003"]);
});

test("name and student ID are required", () => {
  const trip = createTrip({ id: "t1", name: "Science Museum", seats: 1 });
  assert.strictEqual(book(trip, { id: "", name: "Sara" }).status, "invalid");
  assert.strictEqual(book(trip, { id: "1001", name: "  " }).status, "invalid");
});

test("cancelling a student who is not on the trip does nothing", () => {
  const trip = createTrip({ id: "t1", name: "Science Museum", seats: 1 });
  const r = cancel(trip, "9999");
  assert.strictEqual(r.status, "not-found");
  assert.strictEqual(r.trip, trip);
});

test("a trip needs at least one seat", () => {
  assert.throws(() => createTrip({ id: "t1", name: "Bad trip", seats: 0 }));
});

test("CSV export lists booked students and the waiting list", () => {
  let trip = createTrip({ id: "t1", name: "Science Museum", seats: 1 });
  trip = book(trip, sara).trip;
  trip = book(trip, omar).trip;
  const csv = toCSV(trip).split("\n");
  assert.strictEqual(csv.length, 3);
  assert.match(csv[1], /"Sara".*"Booked"/);
  assert.match(csv[2], /"Omar".*"Waiting list"/);
});
