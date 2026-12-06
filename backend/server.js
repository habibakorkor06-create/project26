require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');
const authRoutes = require('./routes/authRoutes');
const storeRoutes = require('./routes/storeRoutes');
const bagRoutes = require('./routes/bagRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const reviewRoutes = require('./routes/reviewRoutes');

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/bags', bagRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api', reviewRoutes); 
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

connectDB();

app.listen(3000, () => {
  console.log('Server running on port 3000');
}); 