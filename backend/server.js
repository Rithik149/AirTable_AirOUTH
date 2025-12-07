require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> console.log('Mongo connected'))
  .catch(err => { console.error(err); process.exit(1); });

// mount routes
const authRoutes = require('./src/routes/auth');
const formRoutes = require('./src/routes/forms');
const webhookRoutes = require('./src/routes/webhooks');

app.use('/auth', authRoutes);
app.use('/api', formRoutes);
app.use('/webhooks', webhookRoutes);

app.listen(PORT, ()=> console.log(`Server listening on ${PORT}`));
