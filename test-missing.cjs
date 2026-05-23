const Database = require('better-sqlite3');
const db = new Database('data/database.db');
const columns = db.prepare("PRAGMA table_info(tickets)").all().map(c => c.name);
const sampleData = {
  assigneeId: "u1",
  assigneeGroupId: "",
  status: "In Progress",
  holdTimeMs: 0,
  lastHoldStartedAt: ""
};
const keys = Object.keys(sampleData);
const missing = keys.filter(k => !columns.includes(k));
console.log("Missing columns:", missing);
