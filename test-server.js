const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const cors = require('cors');
app.use(cors());

app.all('/receive', (req, res) => {
  const timestamp = new Date().toISOString();
  console.log('\n========================================');
  console.log(`[${timestamp}] Received URL`);
  console.log('Method:', req.method);

  if (req.method === 'GET') {
    console.log('Query Parameters:');
    Object.entries(req.query).forEach(([key, value]) => {
      console.log(`  ${key}: ${value}`);
    });
  } else {
    console.log('Body:');
    Object.entries(req.body).forEach(([key, value]) => {
      console.log(`  ${key}: ${value}`);
    });
  }

  console.log('========================================\n');

  res.json({
    success: true,
    received: req.method === 'GET' ? req.query : req.body,
    timestamp
  });
});

app.options('/receive', (req, res) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.sendStatus(200);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Test server running on http://localhost:${PORT}/receive`);
  console.log('Ready to receive URLs from SendIt extension');
  console.log('Press Ctrl+C to stop\n');
});