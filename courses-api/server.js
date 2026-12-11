// Practice challenge: a Courses REST API.
//   GET    /api/courses            all courses (optional ?dept=CS)
//   GET    /api/courses/:code      one course
//   POST   /api/courses            create (code, name, credits required)
//   PATCH  /api/courses/:code      change some fields
//   DELETE /api/courses/:code      delete
//   Bonus: a logger that prints method, url and response time for every request.
const express = require('express');
const cors = require('cors');

function logger(req, res, next) {
  const start = process.hrtime.bigint();
  // "finish" fires when the response has been sent, so the time covers the whole request
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms.toFixed(1)} ms`);
  });
  next();
}

const FIELDS = ['name', 'credits', 'dept', 'instructor'];

// returns a list of problems; empty means the values are fine
function problems(body) {
  const found = [];
  if ('name' in body && (typeof body.name !== 'string' || !body.name.trim())) found.push('name must be a non-empty text');
  if ('credits' in body && !(Number.isInteger(body.credits) && body.credits > 0)) found.push('credits must be a whole number above 0');
  for (const key of ['dept', 'instructor']) {
    if (key in body && typeof body[key] !== 'string') found.push(`${key} must be text`);
  }
  return found;
}

// a function, so every test starts with fresh data
function createApp({ log = true } = {}) {
  const app = express();
  let courses = [
    { code: 'CS101', name: 'Introduction to Computer Science', credits: 3, dept: 'CS', instructor: 'Dr. Toshpulatov' },
    { code: 'CS201', name: 'Data Structures', credits: 3, dept: 'CS', instructor: 'Dr. Park' },
    { code: 'MA101', name: 'Calculus', credits: 4, dept: 'MATH', instructor: 'Dr. Lee' },
  ];
  const find = (code) => courses.find((c) => c.code.toLowerCase() === code.toLowerCase());

  if (log) app.use(logger);
  app.use(cors());
  app.use(express.json()); // must come before the routes that read req.body

  app.get('/api/courses', (req, res) => {
    const { dept } = req.query;
    const list = dept ? courses.filter((c) => c.dept.toLowerCase() === String(dept).toLowerCase()) : courses;
    res.json(list);
  });

  app.get('/api/courses/:code', (req, res) => {
    const course = find(req.params.code);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  });

  app.post('/api/courses', (req, res) => {
    const body = req.body || {};
    const missing = ['code', 'name', 'credits'].filter((k) => body[k] === undefined || body[k] === '');
    if (missing.length) return res.status(400).json({ error: `Missing: ${missing.join(', ')}` });
    const bad = problems(body);
    if (typeof body.code !== 'string') bad.push('code must be text');
    if (bad.length) return res.status(400).json({ error: bad.join('; ') });
    if (find(body.code)) return res.status(409).json({ error: `Course ${body.code} already exists` });

    const course = { code: body.code, name: body.name, credits: body.credits, dept: body.dept || '', instructor: body.instructor || '' };
    courses.push(course);
    res.status(201).location(`/api/courses/${encodeURIComponent(course.code)}`).json(course);
  });

  app.patch('/api/courses/:code', (req, res) => {
    const course = find(req.params.code);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    const body = req.body || {};
    const bad = problems(body);
    if (bad.length) return res.status(400).json({ error: bad.join('; ') });
    // only known fields are copied, and the code itself cannot be changed
    for (const key of FIELDS) if (key in body) course[key] = body[key];
    res.json(course);
  });

  app.delete('/api/courses/:code', (req, res) => {
    const course = find(req.params.code);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    courses = courses.filter((c) => c !== course);
    res.status(204).end();
  });

  app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
  // four arguments make this the error handler (for example: a body that is not valid JSON)
  app.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.status ? 'Invalid request body' : 'Server error' }));

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createApp().listen(PORT, () => console.log(`Courses API on http://localhost:${PORT}`));
}

module.exports = { createApp };
