const mongoose = require('mongoose');
const item = { name: String, cal: Number, cost: Number, veg: Boolean };

const Recipe = mongoose.model('Recipe', new mongoose.Schema({
  title: { type: String, required: true }, cuisine: String,
  time: { type: Number, required: true, min: 1 },
  servings: { type: Number, required: true, min: 1 },
  difficulty: String, equipment: [String],
  ingredients: [{ ...item, qty: Number, unit: String, sub: item }],
  steps: [String], likes: { type: Number, default: 0 },
  ratings: [Number], notes: [String]
}));

const History = mongoose.model('History', new mongoose.Schema({
  title: String, calories: Number, date: { type: Date, default: Date.now }
}));
module.exports = { Recipe, History };
