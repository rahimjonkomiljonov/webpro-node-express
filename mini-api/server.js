// In class: the full mini REST API (dotenv -> cors -> json -> routes -> error handler).
require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');

function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // in-memory data store
  let items = [];
  let nextId = 1;

  app.get('/api/items', (req, res) => res.json(items));

  app.post('/api/items', (req, res) => {
    // id comes last, so a client cannot choose its own id
    const item = { ...req.body, id: nextId++ };
    items.push(item);
    res.status(201).json(item);
  });

  app.delete('/api/items/:id', (req, res) => {
    items = items.filter((i) => i.id !== Number(req.params.id));
    res.status(204).send();
  });

  app.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.message }));
  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createApp().listen(PORT, () => console.log(`API on port ${PORT}`));
}

module.exports = { createApp };
