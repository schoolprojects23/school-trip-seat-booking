# School Trip Seat Booking

A simple web app where students book a seat on a school trip bus, see how many seats are left, and join a waiting list when the bus is full.

**Live app:** https://schoolprojects23.github.io/school-trip-seat-booking/

How to use it:

1. Open the live app (or open `index.html` in any browser — no install needed).
2. Pick a trip. Each card shows how many seats are left.
3. Type the student name, student ID and class, then press **Book seat**.
   - If the bus is full, the student is added to the **waiting list**.
   - The same student ID cannot book the same trip twice.
4. Press **Cancel** next to a name to free a seat. The first student on the waiting list gets it automatically.
5. Press **Download passenger list (CSV)** to get the list for the bus supervisor.

Bookings are saved in your browser, so they stay after you refresh the page.

How to add a change:

1. Open an **issue** that describes the change (for example: "Add a trip date filter").
2. Create a branch from `main` named after the issue, for example `feature/12-date-filter` or `fix/15-cancel-button`.
3. Make the change. Booking rules go in `booking.js`; the screen goes in `index.html`, `style.css` and `app.js`.
4. Run the tests and make sure they all pass:
   ```bash
   node --test
   ```
5. Commit with a clear message that names the issue, for example `Add date filter (#12)`.
6. Push the branch and open a **pull request** into `main`. Ask a teammate to review it.
7. After the review is approved, merge into `main`, close the issue, and add the change to `CHANGELOG.md`.

Project files:

| File | What it does |
|---|---|
| `index.html` | The page |
| `style.css` | How the page looks |
| `app.js` | Connects the page to the booking rules and saves data |
| `booking.js` | Booking rules: seats left, no double booking, waiting list, cancel |
| `tests/booking.test.js` | Automatic tests for the booking rules (`node --test`) |
| `CHANGELOG.md` | What changed in each version |

Team:

- Eyas Hatem Alghamdi (إياس حاتم الغامدي) — developer · Class 202
