// Express study-guide exercises 1 to 4 in one small server.
const express = require('express');

function createApp() {
  const app = express();

  // Exercise 4: order matters. This route is registered BEFORE express.json(),
  // so it cannot see the body.
  app.post('/ex4/too-early', (req, res) => res.json({ body: req.body ?? 'undefined' }));
  app.use(express.json());
  app.post('/ex4/after', (req, res) => res.json({ body: req.body }));

  // Exercise 1: what happens without next()? This middleware either calls next()
  // or sends a response itself. Doing neither would leave the request hanging.
  const gate = (req, res, next) => {
    if (req.query.stop) return res.status(403).json({ error: 'stopped by the middleware' });
    next();
  };
  app.get('/ex1', gate, (req, res) => res.json({ message: 'next() was called, so the route ran' }));

  // Exercise 2: create a user; 400 without name or email, otherwise 201
  const users = [];
  app.post('/api/users', (req, res) => {
    const { name, email } = req.body || {};
    if (!name || !email) return res.status(400).json({ error: 'name and email are required' });
    const user = { id: users.length + 1, name, email };
    users.push(user);
    res.status(201).json(user);
  });

  // Exercise 3: req.params, req.query and req.body side by side
  app.post('/ex3/users/:id', (req, res) => res.json({ params: req.params, query: req.query, body: req.body }));

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createApp().listen(PORT, () => console.log(`Exercises on http://localhost:${PORT}`));
}

module.exports = { createApp };
