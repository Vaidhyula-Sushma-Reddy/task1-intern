
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use(session({
  secret: 'secret123',
  resave: false,
  saveUninitialized: false
}));

let users = [];

function auth(req, res, next) {
  if (req.session.user) next();
  else res.redirect('/login');
}

app.get('/', (req, res) => res.redirect('/login'));

app.get('/register', (req, res) => {
  res.render('register', { error: null, success: null });
});

app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const existing = users.find(u => u.username === username);
  if (existing) {
    return res.render('register', { error: "User already exists", success: null });
  }
  const hashed = await bcrypt.hash(password, 10);
  users.push({ username, password: hashed });
  res.render('login', { error: null, success: "Registration successful! Please login." });
});

app.get('/login', (req, res) => {
  res.render('login', { error: null, success: null });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.render('login', { error: "Invalid username or password", success: null });
  }
  req.session.user = username;
  res.redirect('/dashboard');
});

app.get('/dashboard', auth, (req, res) => {
  res.render('dashboard', { user: req.session.user });
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

app.listen(3000, () => console.log("Running on http://localhost:3000"));
