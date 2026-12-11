# Node.js and Express

Web Programming K0126_002: the Node.js server lab, the practice challenges and the study-guide exercises.

## Run

Needs Node.js 20 or newer.

```
npm install
npm test          # tests every server and the grade calculator
```

| What | Folder | Command |
|---|---|---|
| Node.js lab: `http` server with `/`, `/time`, `/data` and 404 | `node-lab/` | `npm run lab` (copy `.env.example` to `.env` to set the port) |
| Practice challenge: student grade calculator | `grades/` | `npm run grades` |
| Node.js exercises 1–3 | `node-exercises/` | `node ex1-sync-vs-async.js`, `node ex2-exports.js`, `node ex3-list-files.js` |
| Express challenge: Courses REST API with a logger | `courses-api/` | `npm run courses` |
| Express in-class mini API | `mini-api/` | `npm run items` |
| Express exercises 1–4 | `express-exercises/` | `node express-exercises/server.js` |

## Courses API

| Method | Path | Result |
|---|---|---|
| GET | `/api/courses` (`?dept=CS`) | 200, list |
| GET | `/api/courses/:code` | 200, or 404 |
| POST | `/api/courses` | 201; 400 if `code`, `name` or `credits` is missing or wrong; 409 if the code exists |
| PATCH | `/api/courses/:code` | 200; 400 or 404 |
| DELETE | `/api/courses/:code` | 204, or 404 |

```
curl "http://localhost:3000/api/courses?dept=CS"
```

## Study-guide answers

**Node.js 1. `readFileSync` and `readFile`:** `readFileSync` blocks the program until the whole file is read. `readFile` starts the read and carries on, and handles the result later, so a server can keep answering other requests.

**Node.js 2. `module.exports` and `exports`:** `exports` is a second name for the same object. Adding a property to it works, but assigning a new value to `exports` breaks the link, so to export one value assign `module.exports`.

**Node.js 3. List files and sizes:** see `node-exercises/ex3-list-files.js`.

**Node.js 4. Why ignore `node_modules`:** it is large, and `npm install` can rebuild it from `package.json`.

**Express 1. Forgetting `next()`:** if the middleware also sends no response, the request hangs, because the next handler never runs.

**Express 2. Create a user:** see `POST /api/users` in `express-exercises/server.js`.

**Express 3. `req.params`, `req.query`, `req.body`:** `params` are the `:name` parts of the path, `query` is what follows `?`, and `body` is the data sent with the request (it needs `express.json()`).

**Express 4. Why the order of `express.json()` matters:** middleware runs in the order it is added, so a route added before it sees no body.
