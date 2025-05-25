// mock-server.js
const jsonServer = require('json-server');
const auth = require('json-server-auth');
const path = require('path');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'mock-db.json'));
const middlewares = jsonServer.defaults();

// /users and /protected are protected by default
const rules = auth.rewriter({
  users: 600,
  protected: 640
});

server.db = router.db;
server.use(middlewares);
server.use(rules);
server.use(auth);
server.use(router);

const PORT = process.env.MOCK_SERVER_PORT || 4000;
server.listen(PORT, () => {
  console.log(`Mock server running on http://localhost:${PORT}`);
}); 