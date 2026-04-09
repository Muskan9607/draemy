const express = require('express');
const cors = require('cors');
const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const { nanoid } = require('nanoid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;
const SECRET = 'supersecretkey';

const dbFile = path.join(__dirname, 'db.json');
const adapter = new JSONFile(dbFile);
const db = new Low(adapter, { users: [], profiles: [], matches: [] });

async function initDb() {
  await db.read();
  db.data = db.data || { users: [], profiles: [], matches: [] };
  await db.write();
}
initDb();

app.use(cors());
app.use(express.json());

function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({error:'Unauthorized'});
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({error:'Unauthorized'});
  }
}

app.get('/api/ping', (req, res) => res.json({status:'ok'}));

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({error:'Missing fields'});
  await db.read();
  const existing = db.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) return res.status(409).json({error:'Email already exists'});
  const hashed = await bcrypt.hash(password, 10);
  const user = { id: nanoid(), name, email, password: hashed, verified: false, seriousnessScore: 0, activityLevel: 'Low', createdAt: new Date().toISOString() };
  db.data.users.push(user);
  await db.write();
  const token = jwt.sign({id:user.id,email:user.email,name:user.name}, SECRET, {expiresIn:'7d'});
  res.json({token, user:{id:user.id,name:user.name,email:user.email,verified:user.verified}});
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  await db.read();
  const user = db.data.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
  if (!user) return res.status(401).json({error:'Invalid credentials'});
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({error:'Invalid credentials'});
  const token = jwt.sign({id:user.id,email:user.email,name:user.name}, SECRET, {expiresIn:'7d'});
  res.json({token, user:{id:user.id,name:user.name,email:user.email,verified:user.verified}});
});

app.get('/api/users', authenticate, async (req, res) => {
  await db.read();
  const users = db.data.users.map(u => ({id:u.id,name:u.name,email:u.email,verified:u.verified,activityLevel:u.activityLevel,seriousnessScore:u.seriousnessScore}));
  res.json(users);
});

app.post('/api/profiles', authenticate, async (req, res) => {
  const { project, goal, seriousness, hours, skillsHave, skillsNeed, region, timeline, personality } = req.body;
  if (!project || !goal || !seriousness || !hours) return res.status(400).json({error:'Missing fields'});
  await db.read();
  const user = db.data.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({error:'User not found'});
  user.verified = true;
  user.activityLevel = 'Medium';
  user.seriousnessScore = seriousness === 'Highly committed' ? 95 : seriousness === 'Moderate' ? 70 : 45;
  const profile = {
    id: nanoid(), userId: user.id, name: user.name, project, goal, seriousness, hours, skillsHave, skillsNeed, region, timeline, personality,
    vision: `${project} + ${goal} with ${personality} mindset`, commitment: hours, partnerLooking: skillsNeed,
    score: user.seriousnessScore + 2,
    createdAt: new Date().toISOString(), verified: user.verified
  };
  const existing = db.data.profiles.find(p => p.userId === user.id);
  if (existing) {
    Object.assign(existing, profile);
  } else {
    db.data.profiles.push(profile);
  }
  await db.write();
  res.json(profile);
});

app.get('/api/profiles', async (req, res) => {
  await db.read();
  const profiles = db.data.profiles.sort((a,b)=>b.score-a.score);
  res.json(profiles);
});

app.get('/api/matches', authenticate, async (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({error:'Missing userId'});
  await db.read();
  const me = db.data.profiles.find(p => p.userId === userId);
  if (!me) return res.status(404).json({error:'Profile not found'});
  const candidates = db.data.profiles.filter(p => p.userId !== userId);
  const scored = candidates.map(candidate => {
    let score = 0;
    score += me.goal === candidate.goal ? 20 : 0;
    score += me.project === candidate.project ? 16 : 0;
    score += me.seriousness === candidate.seriousness ? 15 : 0;
    score += me.timeline === candidate.timeline ? 12 : 0;
    score += me.personality === candidate.personality ? 12 : 0;
    const sharedSkills = (me.skillsHave || '').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
    const needed = (candidate.skillsNeed || '').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
    score += sharedSkills.filter(s=>needed.includes(s)).length * 3;
    score += candidate.score || 0;
    return {...candidate, compatibility: Math.min(99, Math.round(score / 2))};
  });
  scored.sort((a,b)=>b.compatibility-a.compatibility);
  res.json(scored.slice(0,3));
});

app.post('/api/matches/report', authenticate, async (req, res) => {
  const { reportedUserId, reason } = req.body;
  if (!reportedUserId || !reason) return res.status(400).json({error:'Missing fields'});
  await db.read();
  db.data.matches.push({id:nanoid(), reporter:req.user.id, reportedUserId, reason, createdAt:new Date().toISOString()});
  await db.write();
  res.json({status:'reported'});
});

app.post('/api/login-status', authenticate, (req,res)=> res.json({ok:true, user:req.user}));

app.use(express.static(path.join(__dirname)));

app.listen(port, ()=> console.log(`API running http://localhost:${port}`));