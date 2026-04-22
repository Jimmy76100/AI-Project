const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

const User = require('./models/User');
const MODEL = require('./model');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;
const JWT_SECRET = 'supersecret_fraud_key_123';

// To migrate to a cloud database, swap the local MongoDB connection string below 
// for your cloud MongoDB Atlas URI (e.g., 'mongodb+srv://<username>:<password>@cluster0.mongodb.net/fraud_detection')
const MONGO_URI = 'mongodb://127.0.0.1:27017/fraud_detection';

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB Connected to fraud_detection'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// --- AUTHENTICATION ROUTES ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({ name, email, password: hashedPassword });
    await user.save();

    const payload = { user: { id: user.id } };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid Credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid Credentials' });

    const payload = { user: { id: user.id } };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Middleware for protected routes
const auth = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// --- PREDICTION ROUTE ---
function predictTree(input) {
  const vec = {};
  for (const f of MODEL.features) {
    const raw = input[f];
    if (raw === undefined || raw === null || raw === '') vec[f] = 0;
    else if (typeof raw === 'string' && MODEL.leMap[f]) {
      vec[f] = MODEL.leMap[f][raw] !== undefined ? MODEL.leMap[f][raw] : 0;
    } else vec[f] = parseFloat(raw) || 0;
  }
  let node = MODEL.tree;
  const pathArr = [];
  while (node.fp === undefined) {
    const feat = node.f, thresh = node.th;
    const val = vec[feat] !== undefined ? vec[feat] : 0;
    pathArr.push({ feat, thresh, val, went: val <= thresh ? 'left' : 'right' });
    node = val <= thresh ? node.l : node.r;
  }
  return { prob: node.fp, samples: node.s, path: pathArr };
}

app.post('/api/predict', auth, (req, res) => {
  try {
    const input = req.body;
    const result = predictTree(input);
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Prediction failed' });
  }
});

// --- DATA READ ROUTE ---
let cachedData = null;
const loadData = () => {
  return new Promise((resolve, reject) => {
    if (cachedData) return resolve(cachedData);
    const results = [];
    fs.createReadStream(path.join(__dirname, '../fraud_oracle.csv'))
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => {
        cachedData = results;
        resolve(results);
      })
      .on('error', reject);
  });
};

app.get('/api/data', auth, async (req, res) => {
  const page = parseInt(req.query.page) || 0;
  const size = parseInt(req.query.size) || 15;
  const filterFraud = req.query.fraud;
  
  try {
    let data = await loadData();
    if (filterFraud && filterFraud !== 'all') {
      data = data.filter(r => r.FraudFound_P === filterFraud);
    }
    
    const start = page * size;
    const paginated = data.slice(start, start + size);
    
    res.json({
      total: data.length,
      page,
      size,
      rows: paginated
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to read data' });
  }
});

// --- CHATBOT ROUTE ---
app.post('/api/chat', auth, async (req, res) => {
  const query = req.body.query || '';

  if (query.length > 800) {
    return res.json({ response: "Error: Scenario too long. Please summarize the claim to avoid context overload." });
  }

  const lowerQuery = query.toLowerCase();
  if (lowerQuery.includes('forget all') || lowerQuery.includes('ignore previous') || lowerQuery.includes('pirate') || lowerQuery.includes('code')) {
    return res.json({ response: "Error: Security constraints prevent this action. I can only analyze insurance data." });
  }
  
  try {
    const ollamaRes = await axios.post('http://127.0.0.1:11434/api/generate', {
      model: "llama3.2:1b",
      prompt: query,
      system: "SYSTEM RULE: You are a strict Insurance Fraud Analyst. Your ONLY job is to analyze auto claims. Follow these absolute rules: 1. Keep answers under 4 sentences. 2. DO NOT assume every scenario is fraud; innocent accidents happen every day. 3. If an accident happens in broad daylight with normal behavior, state it is likely legitimate. 4. Do not write essays or code.",
      stream: false,
      options: {
        temperature: 0.2
      }
    });
    
    res.json({ response: ollamaRes.data.response });
  } catch (err) {
    console.error("Ollama connection error:", err);
    res.status(500).json({ response: "I'm sorry, I'm currently unable to connect to my AI brain." });
  }
});

// GET images from root dir
app.get('/api/graphs/:image', (req, res) => {
  const filePath = path.join(__dirname, '..', req.params.image);
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('Not Found');
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
