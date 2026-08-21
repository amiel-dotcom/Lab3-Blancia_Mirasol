import express from 'express';
import dotenv from 'dotenv';
import { pool } from './db';
import pieRoutes from './pieRoutes';

dotenv.config();

const app = express();
app.use(express.json());
app.use('/api/v1', pieRoutes);

const PORT = process.env.PORT || 3000;

app.get('/api/v1/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ status: 'ok', db_time: result.rows[0].now });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error', message: 'Database connection failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});