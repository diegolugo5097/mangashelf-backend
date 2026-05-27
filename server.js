const jsonServer = require('json-server')
const server     = jsonServer.create()
const router     = jsonServer.router('db.json')
const middlewares = jsonServer.defaults()
const crypto     = require('crypto')

server.use(middlewares)
server.use(jsonServer.bodyParser)

// ── CORS ──────────────────────────────────────────────────────────
server.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  if (req.method === 'OPTIONS') return res.sendStatus(200)
  next()
})

const hash = (str) => crypto.createHash('sha256').update(str).digest('hex')

// ── REGISTRO ──────────────────────────────────────────────────────
server.post('/auth/register', (req, res) => {
  const { username, password } = req.body
  if (!username || !password)
    return res.status(400).json({ error: 'Usuario y contraseña requeridos' })
  if (username.length < 3)
    return res.status(400).json({ error: 'Mínimo 3 caracteres en el usuario' })

  const db    = router.db
  const users = db.get('users')
  const exists = users.find({ username }).value()
  if (exists)
    return res.status(409).json({ error: 'Ese usuario ya existe' })

  const id = Date.now().toString()
  users.push({ id, username, password: hash(password), createdAt: Date.now() }).write()

  // Crear colección vacía para el usuario
  db.get('collections').push({ userId: id, series: [] }).write()

  res.json({ id, username })
})

// ── LOGIN ─────────────────────────────────────────────────────────
server.post('/auth/login', (req, res) => {
  const { username, password } = req.body
  if (!username || !password)
    return res.status(400).json({ error: 'Usuario y contraseña requeridos' })

  const db   = router.db
  const user = db.get('users').find({ username, password: hash(password) }).value()
  if (!user)
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' })

  res.json({ id: user.id, username: user.username })
})

// ── COLECCIÓN: obtener ────────────────────────────────────────────
server.get('/collection/:userId', (req, res) => {
  const db  = router.db
  const col = db.get('collections').find({ userId: req.params.userId }).value()
  if (!col) return res.status(404).json({ error: 'Colección no encontrada' })
  res.json(col)
})

// ── COLECCIÓN: guardar (reemplaza toda la colección) ──────────────
server.put('/collection/:userId', (req, res) => {
  const db     = router.db
  const { series } = req.body
  const col    = db.get('collections').find({ userId: req.params.userId })
  if (!col.value()) return res.status(404).json({ error: 'Colección no encontrada' })
  col.assign({ series, updatedAt: Date.now() }).write()
  res.json({ userId: req.params.userId, series })
})

server.use(router)
const PORT = process.env.PORT || 3001
server.listen(PORT, () => console.log(`MangaShelf API corriendo en puerto ${PORT}`))
