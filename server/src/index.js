require('dotenv').config();
const { connectDB } = require('./config/db');
const { createApp } = require('./app');

const port = Number(process.env.PORT) || 5000;

async function start() {
  try {
    await connectDB();
    const app = createApp();
    app.listen(port, () => {
      console.log(`Nirappu API listening on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();

