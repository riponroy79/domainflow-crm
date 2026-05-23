const Database = require('better-sqlite3');
const db = new Database('data/database.db');
console.log(db.prepare("PRAGMA table_info(tickets)").all().map(c => c.name));
