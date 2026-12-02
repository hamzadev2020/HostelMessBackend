import express from 'express';
import cors from 'cors';
import apiRoutes from './routes/index.js';

const app = express();

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());

// Backend root status
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Hostel Mess Management MVC Backend API is running',
    healthCheck: '/api/health',
    firebaseStatus: '/api/firebase-status',
  });
});

// Mount MVC API Routes
app.use('/api', apiRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: req.path.startsWith('/api') ? 'API endpoint not found' : 'Route not found',
  });
});

export default app;
