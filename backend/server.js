import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import habitsRouter   from './routes/habits.js';
import checkinsRouter from './routes/checkins.js';
import rewardsRouter  from './routes/rewards.js';
import goalsRouter    from './routes/goals.js';

const app  = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// Routes
app.use('/api/habits',   habitsRouter);
app.use('/api/checkins', checkinsRouter);
app.use('/api/rewards',  rewardsRouter);
app.use('/api/goals',    goalsRouter);

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Global error handler — always returns { error: "message" }
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
