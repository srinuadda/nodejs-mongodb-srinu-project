// Simple Node.js app connecting to MongoDB, exposing / and /health and /metrics endpoints
const express = require('express');
const mongoose = require('mongoose');
const client = require('prom-client'); // for Prometheus metrics
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics();

const app = express();
const port = process.env.PORT || 3000;

// Build Mongo URI from envs (set by k8s config/secret)
const user = process.env.MONGO_USER || '';
const pass = process.env.MONGO_PASS || '';
const host = process.env.MONGO_HOST || 'mongodb-service';
const db = process.env.MONGO_DB || 'myapp';
const authPart = user ? `${user}:${pass}@` : '';
const uri = `mongodb://${authPart}${host}:27017/${db}`;

mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(e => console.error('MongoDB connection error', e));

app.get('/', async (req, res) => {
  res.json({ message: 'Welcome to the Node.js MongoDB API!', dbUriHost: host });
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

app.listen(port, () => console.log(`Server running on port ${port}`));
