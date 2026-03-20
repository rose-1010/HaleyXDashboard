const express = require('express');
const cors = require('cors');
const orderRoutes = require('./src/routes/orderRoutes');
const dashboardRoutes = require('./src/routes/dashboardRoutes');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

app.use('/api/orders', orderRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy' });
});

// Sync db on startup (in memory/sqlite for dev convenience if needed, though prisma push does this)
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
