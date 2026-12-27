var express = require('express');
var bcrypt = require('bcryptjs');
var jwt = require('jsonwebtoken');
var crypto = require('crypto');
var Pool = require('pg').Pool;

var pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});
var SECRET = process.env.JWT_SECRET;
var app = express();
app.use(express.json());
app.use(express.static('public'));

function validName(u) { return typeof u === 'string' && /^[a-zA-Z0-9_]{3,20}$/.test(u); }
function validPass(p) { return typeof p === 'string' && p.length >= 6 && p.length <= 72; }

app.post('/api/signup', function (req, res) {
  var u = (req.body.username || '').toLowerCase();
  var p = req.body.password;
  if (!validName(u)) return res.status(400).json({ error: 'Username: 3 to 20 letters, numbers or underscore.' });
  if (!validPass(p)) return res.status(400).json({ error: 'Password must be 6 to 72 characters.' });
  var code = crypto.randomBytes(6).toString('hex');
  var ph = bcrypt.hashSync(p, 10);
  var rh = bcrypt.hashSync(code, 10);
  pool.query('insert into users (username, password_hash, recovery_hash) values ($1,$2,$3) returning id',
    [u, ph, rh], function (err, r) {
      if (err) {
        if (err.code === '23505') return res.status(409).json({ error: 'Username already taken.' });
        console.error(err);
        return res.status(500).json({ error: 'Server error.' });
      }
      var token = jwt.sign({ id: r.rows[0].id, u: u }, SECRET, { expiresIn: '30d' });
      res.json({ token: token, username: u, recoveryCode: code });
    });
});

app.post('/api/login', function (req, res) {
  var u = (req.body.username || '').toLowerCase();
  var p = req.body.password || '';
  pool.query('select * from users where username=$1', [u], function (err, r) {
    if (err) { console.error(err); return res.status(500).json({ error: 'Server error.' }); }
    if (!r.rows.length || !bcrypt.compareSync(p, r.rows[0].password_hash)) {
      return res.status(401).json({ error: 'Wrong username or password.' });
    }
    var token = jwt.sign({ id: r.rows[0].id, u: u }, SECRET, { expiresIn: '30d' });
    res.json({ token: token, username: u });
  });
});

app.listen(process.env.PORT || 3000, function () { console.log('running'); });
