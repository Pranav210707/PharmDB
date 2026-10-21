import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { testConnection } from './db/connection.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config();

// Route Handlers
import categoriesRouter from './routes/categories.js';
import medicinesRouter from './routes/medicines.js';
import batchesRouter from './routes/batches.js';
import inventoryRouter from './routes/inventory.js';
import suppliersRouter from './routes/suppliers.js';
import doctorsRouter from './routes/doctors.js';
import customersRouter from './routes/customers.js';
import employeesRouter from './routes/employees.js';
import purchasesRouter from './routes/purchases.js';
import prescriptionsRouter from './routes/prescriptions.js';
import salesRouter from './routes/sales.js';
import dashboardRouter from './routes/dashboard.js';
import reportsRouter from './routes/reports.js';

const app = express();
const PORT = parseInt(process.env.PORT || '5001', 10);

// Middleware
app.use(cors({
  origin: '*', // For development: allow requests from Vite (http://localhost:5173) or any client
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// API Root Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'PharmDB REST API Server',
    timestamp: new Date().toISOString()
  });
});

// Mount Routes
app.use('/api/categories', categoriesRouter);
app.use('/api/medicines', medicinesRouter);
app.use('/api/batches', batchesRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/suppliers', suppliersRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/customers', customersRouter);
app.use('/api/employees', employeesRouter);
app.use('/api/purchases', purchasesRouter);
app.use('/api/prescriptions', prescriptionsRouter);
app.use('/api/sales', salesRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/reports', reportsRouter);

// 404 Route Not Found Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`
  });
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    code: err.code || 'SERVER_ERROR'
  });
});

// Start Server
const server = app.listen(PORT, async () => {
  console.log(`\n======================================================`);
  console.log(`🚀 PharmDB API Server running on http://localhost:${PORT}`);
  console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`======================================================`);
  
  // Verify MySQL Connectivity
  await testConnection();
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${PORT} is already in use (on macOS, AirPlay Receiver frequently occupies port 5000).`);
    console.error(`👉 Change PORT in server/.env (e.g. PORT=5001 or 5002).\n`);
  } else {
    console.error('Server startup error:', err);
  }
});
