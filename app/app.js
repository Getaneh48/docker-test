const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const PORT = 3000;

async function connectWithRetry() {
  let retries = 50;
  while (retries) {
    try {
      const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'db',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'rootpass',
        database: process.env.DB_NAME || 'todoapp'
      });
      console.log("✅ Connected to MySQL!");
      return connection;
    } catch (err) {
      console.error("DB connection failed, retrying...", err.message);
      retries -= 1;
      await new Promise(res => setTimeout(res, 5000));
    }
  }
  throw new Error("Could not connect to MySQL after retries");
}

let db;
connectWithRetry().then(conn => {
  db = conn;
  db.execute(`
    CREATE TABLE IF NOT EXISTS todos (id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(255) NOT NULL, completed BOOLEAN DEFAULT FALSE);
  `);
});

app.get('/', async (req, res) => {
  try {
    const [rows] = await db.query("SELECT NOW() AS time");
    res.send(`Hello from Express! DB time: ${rows[0].time}`);
  } catch (err) {
    res.status(500).send("Error querying DB: " + err.message);
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});
