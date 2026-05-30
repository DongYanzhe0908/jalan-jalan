import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'submissions.json');
const ADMIN_KEY = process.env.ADMIN_KEY || 'jalan2025';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

function readSubmissions() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    }
  } catch {
    /* ignore */
  }
  return [];
}

function writeSubmissions(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

app.post('/api/submit', (req, res) => {
  const { dates, activities } = req.body;

  if (!Array.isArray(dates) || !Array.isArray(activities)) {
    return res.status(400).json({ error: 'Invalid submission' });
  }

  const submission = {
    id: uuidv4(),
    dates,
    activities,
    submittedAt: new Date().toISOString(),
  };

  const submissions = readSubmissions();
  submissions.push(submission);
  writeSubmissions(submissions);

  res.json({ success: true, id: submission.id });
});

app.get('/api/submissions', (req, res) => {
  const { key } = req.query;
  if (key !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  res.json(readSubmissions());
});

const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) return res.status(404).end();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Admin key: ${ADMIN_KEY}`);
});
