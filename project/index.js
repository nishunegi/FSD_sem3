import express from 'express';
import fs from 'fs';
import { customize, isVeg } from './rules.js';

const seed = (id,title,cuisine,category,minutes,difficulty,equipment,ingredients,steps) =>
  ({ id,title,cuisine,category,minutes,difficulty,equipment,ingredients,steps,likes:[],hypes:[],ratings:{},notes:[] });
const SEED = [
  seed(1,'Butter paneer','Indian','Dinner',35,'medium',['pan','blender'],
    [['paneer',120,'g',2.9,0.4],['tomato',150,'g',0.2,0.04],['butter',15,'g',7.2,0.5],['cream',20,'g',3,0.25],['spices',5,'g',3,0.6]],
    ['Blend the {tomato} until smooth.','Melt the {butter}, add spices and the puree. Simmer 10 minutes.','Add {paneer} and {cream}. Cook 5 minutes.']),
  seed(2,'Chicken rice bowl','Asian','Lunch',30,'easy',['pressure cooker','pan'],
    [['chicken',150,'g',1.65,0.3],['rice',75,'g',3.6,0.08],['oil',10,'g',9,0.15],['spices',3,'g',3,0.6]],
    ['Cook the {rice} until soft.','Heat oil and cook the {chicken} with spices all the way through.','Serve the {chicken} over the {rice}.']),
  seed(3,'Egg bhurji','Indian','Breakfast',15,'easy',['pan'],
    [['egg',2,'pc',70,7],['tomato',60,'g',0.2,0.04],['oil',8,'g',9,0.15],['spices',2,'g',3,0.6]],
    ['Heat oil and soften the {tomato}.','Add spices and {egg}. Stir until cooked through.'])
];
const FILE = './db.json';
const db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : { recipes: SEED, users: {} };
const save = () => fs.writeFileSync(FILE, JSON.stringify(db));
const user = req => {
  const name = String(req.get('x-user') || 'guest');
  if (!Object.hasOwn(db.users, name)) db.users[name] = { favorites: [], history: [] };
  return db.users[name];
};
const app = express();
app.use(express.json({ limit: '2mb' }));
const find = (req, res) => db.recipes.find(r => r.id === +req.params.id) || void res.status(404).json({ error: 'Recipe not found' });
const view = r => ({ ...r, veg: r.ingredients.every(i => isVeg(i[0])), rating: avg(Object.values(r.ratings)) });
const avg = a => a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : 0;

app.get('/api/recipes', (req, res) => res.json(db.recipes.map(view)));
app.post('/api/recipes', (req, res) => {
  const b = req.body;
  if (!b.title || !b.ingredients?.length || !b.steps?.length)
    return res.status(400).json({ error: 'Add a title, ingredients and steps' });
  db.recipes.push(seed(Date.now(), b.title, b.cuisine || 'Other', b.category || 'Other', +b.minutes || 30,
    b.difficulty || 'easy', b.equipment || [], b.ingredients, b.steps));
  if (String(b.photo).startsWith('data:image/')) db.recipes.at(-1).photo = b.photo;
  save(); res.status(201).json({ ok: true });
});
app.post('/api/match', (req, res) => {
  const out = db.recipes.map(r => customize(view(r), req.body)).filter(Boolean);
  // rank: fewest missing ingredients, then fewest changes, then best rating
  out.sort((a, b) => a.missing.length - b.missing.length || a.notesOnChanges.length - b.notesOnChanges.length || b.rating - a.rating);
  res.json(out);
});
app.post('/api/recipes/:id/:action', (req, res) => {
  const r = find(req, res); if (!r) return;
  const u = user(req), name = req.get('x-user') || 'guest', { action } = req.params;
  const toggle = (a, v) => a.includes(v) ? a.splice(a.indexOf(v), 1) : a.push(v);
  if (action === 'like') toggle(r.likes, name);
  else if (action === 'hype') toggle(r.hypes, name);
  else if (action === 'favorite') toggle(u.favorites, r.id);
  else if (action === 'rate') r.ratings[name] = Math.min(5, Math.max(1, +req.body.stars));
  else if (action === 'note' && req.body.text) r.notes.push({ name, text: req.body.text });
  else if (action === 'cooked') u.history.push({ title: r.title, calories: +req.body.calories, date: new Date().toLocaleDateString('en-CA') });
  else return res.status(400).json({ error: 'Unknown action' });
  save(); res.json({ ok: true });
});
app.get('/api/profile', (req, res) => {
  const u = user(req), days = new Set(u.history.map(h => h.date));
  const d = new Date(), key = () => d.toLocaleDateString('en-CA');
  const today = u.history.filter(h => h.date === key()).reduce((t, h) => t + h.calories, 0);
  if (!days.has(key())) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (days.has(key())) { streak++; d.setDate(d.getDate() - 1); }
  const badges = [[u.history.length >= 1, 'First meal'], [u.history.length >= 10, '10 meals cooked'], [streak >= 3, '3-day streak']]
    .filter(b => b[0]).map(b => b[1]);
  res.json({ ...u, streak, today, badges });
});
app.listen(4000, () => console.log('API on http://localhost:4000'));
