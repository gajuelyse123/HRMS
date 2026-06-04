require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const { repairDemoPasswords } = require('./config/bootstrap');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/employees', require('./routes/employees'));
app.use('/api/departments', require('./routes/departments'));
app.use('/api/positions', require('./routes/positions'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', db: 'MySQL' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

connectDB().then(async () => {
  await repairDemoPasswords();
  app.listen(PORT, () => console.log(`HRMS MySQL Server running on port ${PORT}`));
});
