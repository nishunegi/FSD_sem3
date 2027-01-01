function adapt(recipe, { diet, servings, missing = [] }) {
  const n = Number(servings) || recipe.servings, k = n / recipe.servings;
  const swaps = [], problems = [];
  let cal = 0, cost = 0;
  const ingredients = recipe.ingredients.map(i => {
    let use = i;
    const notVeg = diet === 'veg' && !i.veg;
    if (notVeg || missing.includes(i.name)) {
      if (i.sub?.name && (!notVeg || i.sub.veg)) {
        use = i.sub; swaps.push(`${i.name} → ${use.name}`);
      } else problems.push(`No substitute for ${i.name}`);
    }
    cal += use.cal * k; cost += use.cost * k;
    return { name: use.name, original: i.name, qty: +(i.qty * k).toFixed(2), unit: i.unit };
  });
  return { servings: n, ingredients, swaps, problems,
    calories: Math.round(cal / n), cost: Math.round(cost) };
}
module.exports = adapt;
