const Database = require('better-sqlite3')

const db = new Database(path.join(__dirname, "./data/user.db"))

const userMake = `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username UNIQUE TEXT,
    password_hash TEXT,
    created_at DATE);`

console
