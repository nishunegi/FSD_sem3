// ingredient: [name, qty per portion, unit, kcal per unit, ₹ per unit]
export const SUBS = {
  chicken: [['paneer',1,'g',2.9,0.4],['tofu',1,'g',0.8,0.3]],
  paneer: [['tofu',1,'g',0.8,0.3],['chicken',1,'g',1.65,0.3],['chickpeas',1,'g',1.6,0.12]],
  egg: [['paneer',50,'g',2.9,0.4]],
  butter: [['oil',0.8,'g',9,0.15]],
  cream: [['curd',1,'g',0.6,0.08]],
  curd: [['lemon juice',0.3,'ml',0.2,0.2]],
  rice: [['poha',1,'g',3.5,0.08]],
  tomato: [['tomato puree',0.5,'g',0.4,0.15]]
};
export const ALT_EQUIPMENT = { 'pressure cooker': ['pot',20], oven: ['pan',10], blender: ['knife',5] };
const NONVEG = ['chicken','egg','fish','mutton','prawn'];
const STAPLES = ['salt','water','oil','spices'];
export const isVeg = n => !NONVEG.some(x => n.includes(x));
const list = s => String(s || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
const LEVEL = { easy: 1, medium: 2, hard: 3 };

export function customize(r, p) {
  const have = list(p.have), owned = list(p.equipment), n = Number(p.portions) || 2;
  const notes = [], missing = [], names = {};
  let minutes = r.minutes;
  if (p.skill && LEVEL[r.difficulty] > LEVEL[p.skill]) return null;
  const ings = [];
  for (let [name, qty, unit, kcal, cost] of r.ingredients) {
    const orig = name, subs = SUBS[name] || [];
    const banned = p.diet === 'veg' && !isVeg(name);
    const absent = have.length && !have.includes(name) && !STAPLES.includes(name);
    let sub = p.protein && subs.find(s => s[0] === p.protein);
    if (!sub && (banned || absent))
      sub = subs.find(s => (p.diet !== 'veg' || isVeg(s[0])) && (!have.length || have.includes(s[0])));
    if (sub && p.diet === 'veg' && !isVeg(sub[0])) sub = null;
    if (sub) {
      [name, , unit, kcal, cost] = sub; qty *= sub[1];
      notes.push(`Use ${name} instead of ${orig}`);
    } else if (banned) return null;
    else if (absent) missing.push(name);
    names[orig] = name;
    ings.push({ name, qty, unit, kcal, cost });
  }
  if (p.diet === 'nonveg' && ings.every(i => isVeg(i.name))) return null;
  if (p.protein && !ings.some(i => i.name === p.protein)) return null;
  const equipment = [];
  for (const e of r.equipment) {
    if (!owned.length || owned.includes(e)) { equipment.push(e); continue; }
    const alt = ALT_EQUIPMENT[e];
    if (!alt || !owned.includes(alt[0])) return null;
    equipment.push(alt[0]); minutes += alt[1];
    notes.push(`Use a ${alt[0]} instead of a ${e} (+${alt[1]} min)`);
  }
  const sum = k => ings.reduce((t, i) => t + i.qty * i[k], 0);
  if (p.calories && sum('kcal') > p.calories) {
    ings.filter(i => ['oil','butter','cream'].includes(i.name)).forEach(i => (i.qty /= 2));
    notes.push('Halved the added fat to lower calories');
    if (sum('kcal') > p.calories) return null;
  }
  const cost = Math.round(sum('cost') * n), calories = Math.round(sum('kcal'));
  if ((p.time && minutes > p.time) || (p.budget && cost > p.budget)) return null;
  return {
    ...r, minutes, equipment, cost, calories, portions: n, notesOnChanges: notes, missing,
    ingredients: ings.map(i => ({ name: i.name, unit: i.unit, qty: Math.round(i.qty * n * 10) / 10 })),
    steps: r.steps.map(s => s.replace(/\{(.+?)\}/g, (_, k) => names[k] || k))
  };
}
