require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors()); 
app.use(express.json()); 

// Routes
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const aiRoutes = require('./routes/ai');
app.use('/api/ai', aiRoutes);

// Database & Server Start
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI; 

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Lafiya Cloud Database Connected!'))
  .catch((err) => console.error('⚠️ Database Connection Failed:', err.message));

app.listen(PORT, () => {
  console.log(`🚀 Lafiya Backend Live on Port ${PORT}`);
});