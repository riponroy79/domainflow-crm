const Database = require('better-sqlite3');
const db = new Database('data/database.db');
try {
  let ticket = db.prepare("SELECT * FROM tickets LIMIT 1").get();
  console.log("Ticket before:", ticket);
  const stmt = db.prepare(`UPDATE "tickets" SET "status" = ?, "holdTimeMs" = ?, "lastHoldStartedAt" = ? WHERE id = ?`);
  const result = stmt.run("In Progress", ticket.holdTimeMs || 0, ticket.lastHoldStartedAt || "", ticket.id);
  console.log("Result:", result);
  console.log("Ticket after:", db.prepare("SELECT * FROM tickets WHERE id = ?").get(ticket.id));
} catch (e) {
  console.error("Error:", e);
}
