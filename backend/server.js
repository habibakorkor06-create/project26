require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');
const storeRoutes = require('./routes/storeRoutes');
const bagRoutes = require('./routes/bagRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/stores', storeRoutes);
app.use('/api/bags', bagRoutes);


app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', require('./routes/authRoutes'));   // <- add this line

connectDB();

app.listen(3000, () => {
  console.log('Server running on port 3000');
});