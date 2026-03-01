require('dotenv').config();
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME || 'aahara';

const CustomFoodSchema = new mongoose.Schema({
  food_id: String, name: String, description: String,
  calories: Number, protein: Number, carbs: Number, fat: Number, fiber: Number,
  serving_size: String, category: String, is_common: Boolean, created_by: String,
  created_at: { type: Date, default: Date.now },
});
const CustomFood = mongoose.model('CustomFood', CustomFoodSchema);

const commonFoods = [
  { name: 'White Rice (cooked)', description: 'Steamed white rice', calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4, serving_size: '100g', category: 'Grains' },
  { name: 'Brown Rice (cooked)', description: 'Steamed brown rice', calories: 112, protein: 2.3, carbs: 24, fat: 0.8, fiber: 1.8, serving_size: '100g', category: 'Grains' },
  { name: 'Chicken Breast (grilled)', description: 'Boneless skinless grilled chicken breast', calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, serving_size: '100g', category: 'Protein' },
  { name: 'Salmon (baked)', description: 'Baked Atlantic salmon fillet', calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0, serving_size: '100g', category: 'Protein' },
  { name: 'Egg (boiled)', description: 'Hard-boiled whole egg', calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0, serving_size: '100g', category: 'Protein' },
  { name: 'Banana', description: 'Medium ripe banana', calories: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6, serving_size: '100g', category: 'Fruits' },
  { name: 'Apple', description: 'Medium red apple with skin', calories: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4, serving_size: '100g', category: 'Fruits' },
  { name: 'Avocado', description: 'Fresh ripe avocado', calories: 160, protein: 2, carbs: 9, fat: 15, fiber: 7, serving_size: '100g', category: 'Fruits' },
  { name: 'Broccoli (steamed)', description: 'Steamed broccoli florets', calories: 35, protein: 2.4, carbs: 7, fat: 0.4, fiber: 3.3, serving_size: '100g', category: 'Vegetables' },
  { name: 'Sweet Potato (baked)', description: 'Baked sweet potato without skin', calories: 90, protein: 2, carbs: 21, fat: 0.1, fiber: 3.3, serving_size: '100g', category: 'Vegetables' },
  { name: 'Spinach (raw)', description: 'Fresh raw spinach leaves', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, serving_size: '100g', category: 'Vegetables' },
  { name: 'Greek Yogurt', description: 'Plain non-fat Greek yogurt', calories: 59, protein: 10, carbs: 3.6, fat: 0.4, fiber: 0, serving_size: '100g', category: 'Dairy' },
  { name: 'Whole Milk', description: 'Whole cow milk', calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3, fiber: 0, serving_size: '100g', category: 'Dairy' },
  { name: 'Cheddar Cheese', description: 'Aged cheddar cheese', calories: 403, protein: 25, carbs: 1.3, fat: 33, fiber: 0, serving_size: '100g', category: 'Dairy' },
  { name: 'Almonds', description: 'Raw whole almonds', calories: 579, protein: 21, carbs: 22, fat: 50, fiber: 12, serving_size: '100g', category: 'Nuts & Seeds' },
  { name: 'Peanut Butter', description: 'Smooth peanut butter', calories: 588, protein: 25, carbs: 20, fat: 50, fiber: 6, serving_size: '100g', category: 'Nuts & Seeds' },
  { name: 'Oatmeal (cooked)', description: 'Cooked rolled oats', calories: 68, protein: 2.4, carbs: 12, fat: 1.4, fiber: 1.7, serving_size: '100g', category: 'Grains' },
  { name: 'Whole Wheat Bread', description: 'Whole wheat sandwich bread', calories: 247, protein: 13, carbs: 41, fat: 3.4, fiber: 7, serving_size: '100g', category: 'Grains' },
  { name: 'Lentils (cooked)', description: 'Boiled green lentils', calories: 116, protein: 9, carbs: 20, fat: 0.4, fiber: 8, serving_size: '100g', category: 'Legumes' },
  { name: 'Tofu (firm)', description: 'Firm tofu block', calories: 76, protein: 8, carbs: 1.9, fat: 4.8, fiber: 0.3, serving_size: '100g', category: 'Protein' },
  { name: 'Olive Oil', description: 'Extra virgin olive oil', calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0, serving_size: '100ml', category: 'Oils' },
  { name: 'Honey', description: 'Raw natural honey', calories: 304, protein: 0.3, carbs: 82, fat: 0, fiber: 0.2, serving_size: '100g', category: 'Sweeteners' },
  { name: 'Pasta (cooked)', description: 'Cooked spaghetti pasta', calories: 131, protein: 5, carbs: 25, fat: 1.1, fiber: 1.8, serving_size: '100g', category: 'Grains' },
  { name: 'Quinoa (cooked)', description: 'Cooked white quinoa', calories: 120, protein: 4.4, carbs: 21, fat: 1.9, fiber: 2.8, serving_size: '100g', category: 'Grains' },
  { name: 'Paneer', description: 'Indian cottage cheese', calories: 265, protein: 18, carbs: 1.2, fat: 21, fiber: 0, serving_size: '100g', category: 'Dairy' },
  { name: 'Dal (Toor)', description: 'Cooked toor dal', calories: 128, protein: 8, carbs: 21, fat: 0.6, fiber: 5, serving_size: '100g', category: 'Legumes' },
  { name: 'Chapati', description: 'Whole wheat Indian flatbread', calories: 120, protein: 3.7, carbs: 18, fat: 3.7, fiber: 2, serving_size: '1 piece', category: 'Grains' },
  { name: 'Idli', description: 'Steamed rice-lentil cake', calories: 39, protein: 2, carbs: 8, fat: 0.1, fiber: 0.5, serving_size: '1 piece', category: 'Grains' },
  { name: 'Dosa', description: 'Thin rice-lentil crepe', calories: 133, protein: 3.9, carbs: 18, fat: 4.8, fiber: 1, serving_size: '1 piece', category: 'Grains' },
  { name: 'Sambar', description: 'South Indian lentil vegetable stew', calories: 65, protein: 3, carbs: 9, fat: 1.5, fiber: 2, serving_size: '100ml', category: 'Soups' },
];

async function seed() {
  await mongoose.connect(`${MONGO_URL}/${DB_NAME}`);
  console.log('Connected to MongoDB');
  const count = await CustomFood.countDocuments({ is_common: true });
  if (count > 0) {
    console.log(`Already seeded ${count} common foods. Skipping.`);
    process.exit(0);
  }
  const docs = commonFoods.map((f) => ({ ...f, food_id: uuidv4(), is_common: true, created_by: 'system' }));
  await CustomFood.insertMany(docs);
  console.log(`Seeded ${docs.length} common foods successfully.`);
  process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });
