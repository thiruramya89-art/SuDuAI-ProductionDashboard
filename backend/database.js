
const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const dbPath = path.join(__dirname, "orders.db");

async function initializeDatabase() {
    const SQL = await initSqlJs();

    let db;

    if (fs.existsSync(dbPath)) {
        const fileBuffer = fs.readFileSync(dbPath);
        db = new SQL.Database(fileBuffer);
    } else {
        db = new SQL.Database();
    }

    db.run(`
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            productName TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'Pending',
            dueDate TEXT NOT NULL
        )
    `);

    return db;
}

function saveDatabase(db) {
    const data = db.export();
    fs.writeFileSync(dbPath, Buffer.from(data));
}

module.exports = { initializeDatabase, saveDatabase };
