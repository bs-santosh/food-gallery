require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const { OAuth2Client } = require('google-auth-library');
const { spawn } = require('child_process');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '50mb' }));

const PORT = process.env.PORT || 8002;
const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME || 'aahara';
const JWT_SECRET = process.env.JWT_SECRET;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const USDA_API_KEY = process.env.USDA_API_KEY || 'DEMO_KEY';

// MongoDB
mongoose.connect(`${MONGO_URL}/${DB_NAME}`).then(() => console.log('MongoDB connected')).catch(e => console.error('MongoDB error:', e));

// ---- Mongoose Models ----
const UserSchema = new mongoose.Schema({
  user_id: { type: String, unique: true },
  name: String,
  email: { type: String, unique: true },
  password_hash: String,
  provider: { type: String, default: 'email' },
  google_id: String,
  avatar_url: String,
  total_points: { type: Number, default: 0 },
  daily_calorie_goal: { type: Number, default: 2000 },
  daily_protein_goal: { type: Number, default: 50 },
  created_at: { type: Date, default: Date.now },
});

const PhotoSchema = new mongoose.Schema({
  photo_id: { type: String, unique: true },
  user_id: String,
  image_data: String,
  tags: [mongoose.Schema.Types.Mixed],
  analyzed: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
});

const ScheduleSchema = new mongoose.Schema({
  schedule_id: { type: String, unique: true },
  user_id: String,
  meal_type: String,
  time: String,
  days: [String],
  reminder_enabled: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now },
});

const RewardSchema = new mongoose.Schema({
  user_id: String,
  points: Number,
  reason: String,
  photo_id: String,
  created_at: { type: Date, default: Date.now },
});

const CustomFoodSchema = new mongoose.Schema({
  food_id: { type: String, unique: true },
  name: String,
  description: String,
  calories: { type: Number, default: 0 },
  protein: { type: Number, default: 0 },
  carbs: { type: Number, default: 0 },
  fat: { type: Number, default: 0 },
  fiber: { type: Number, default: 0 },
  serving_size: String,
  category: String,
  is_common: { type: Boolean, default: false },
  created_by: String,
  created_at: { type: Date, default: Date.now },
});

const User = mongoose.model('User', UserSchema);
const Photo = mongoose.model('Photo', PhotoSchema);
const Schedule = mongoose.model('Schedule', ScheduleSchema);
const Reward = mongoose.model('Reward', RewardSchema);
const CustomFood = mongoose.model('CustomFood', CustomFoodSchema);

// ---- Auth Middleware ----
const auth = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ detail: 'Not authenticated' });
  try {
    const decoded = jwt.verify(header.split(' ')[1], JWT_SECRET);
    const user = await User.findOne({ user_id: decoded.sub }).select('-password_hash -__v -_id');
    if (!user) return res.status(401).json({ detail: 'User not found' });
    req.user = user.toObject();
    next();
  } catch {
    return res.status(401).json({ detail: 'Invalid token' });
  }
};

const createToken = (userId) => jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: '24h' });

// ---- Gemini Analysis Helper ----
function analyzeFood(imageBase64) {
  return new Promise((resolve, reject) => {
    const proc = spawn('/root/.venv/bin/python3', ['-c', `
import sys, json, asyncio, os
os.environ['EMERGENT_LLM_KEY'] = '${process.env.EMERGENT_LLM_KEY || ''}'
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
async def analyze():
    chat = LlmChat(
        api_key=os.environ.get('EMERGENT_LLM_KEY'),
        session_id='food-' + os.urandom(8).hex(),
        system_message='You are a food nutrition analyst. Analyze food photos and identify individual food items with estimated nutritional content. Always respond with ONLY a valid JSON array. Each object must have: name (string), description (string), calories (number), protein (number in grams), carbs (number in grams), fat (number in grams), fiber (number in grams).'
    ).with_model('gemini', 'gemini-3-flash-preview')
    data = json.loads(sys.stdin.read())
    ic = ImageContent(image_base64=data['image'])
    msg = UserMessage(text='Analyze this food plate photo. Identify each distinct food item and estimate nutritional content. Return ONLY a JSON array.', file_contents=[ic])
    r = await chat.send_message(msg)
    print(r)
asyncio.run(analyze())
`], {
      cwd: path.join(__dirname),
      env: { ...process.env, PYTHONPATH: '/root/.venv/lib/python3.11/site-packages' }
    });
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (d) => (stdout += d));
    proc.stderr.on('data', (d) => (stderr += d));
    proc.on('close', (code) => {
      if (code !== 0) return reject(new Error(stderr || 'Analysis failed'));
      resolve(stdout.trim());
    });
    proc.on('error', (err) => reject(err));
    proc.stdin.write(JSON.stringify({ image: imageBase64 }));
    proc.stdin.end();
  });
}

// ---- Health ----
app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'aahara' }));

// ---- Auth Routes ----
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ detail: 'Email already registered' });
    const user_id = uuidv4();
    const password_hash = await bcrypt.hash(password, 10);
    await User.create({ user_id, name, email, password_hash, provider: 'email' });
    const token = createToken(user_id);
    res.json({ token, user: { user_id, name, email, total_points: 0, daily_calorie_goal: 2000, daily_protein_goal: 50 } });
  } catch (e) {
    res.status(500).json({ detail: e.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.password_hash) return res.status(401).json({ detail: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ detail: 'Invalid credentials' });
    const token = createToken(user.user_id);
    res.json({
      token,
      user: { user_id: user.user_id, name: user.name, email: user.email, total_points: user.total_points, daily_calorie_goal: user.daily_calorie_goal, daily_protein_goal: user.daily_protein_goal, avatar_url: user.avatar_url, provider: user.provider },
    });
  } catch (e) {
    res.status(500).json({ detail: e.message });
  }
});

// Google OAuth - verify id_token from @react-oauth/google
// REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
app.post('/api/auth/google', async (req, res) => {
  try {
    const { credential } = req.body;
    if (!GOOGLE_CLIENT_ID) return res.status(400).json({ detail: 'Google OAuth not configured. Add GOOGLE_CLIENT_ID to .env' });
    const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    const { email, name, picture, sub: googleId } = payload;

    let user = await User.findOne({ $or: [{ google_id: googleId }, { email }] });
    if (user) {
      if (!user.google_id) {
        user.google_id = googleId;
        user.avatar_url = picture;
        user.provider = 'google';
        await user.save();
      }
    } else {
      const user_id = uuidv4();
      user = await User.create({ user_id, name, email, google_id: googleId, avatar_url: picture, provider: 'google' });
    }
    const token = createToken(user.user_id);
    res.json({
      token,
      user: { user_id: user.user_id, name: user.name, email: user.email, total_points: user.total_points, daily_calorie_goal: user.daily_calorie_goal, daily_protein_goal: user.daily_protein_goal, avatar_url: user.avatar_url, provider: 'google' },
    });
  } catch (e) {
    res.status(401).json({ detail: 'Google authentication failed: ' + e.message });
  }
});

// Social login stub (Facebook)
app.post('/api/auth/social-login', async (req, res) => {
  try {
    const { provider, token, name, email } = req.body;
    let user = await User.findOne({ email });
    if (user) {
      const jwtToken = createToken(user.user_id);
      return res.json({ token: jwtToken, user: { user_id: user.user_id, name: user.name, email: user.email, total_points: user.total_points, daily_calorie_goal: user.daily_calorie_goal, daily_protein_goal: user.daily_protein_goal, provider: user.provider }, message: `Logged in via ${provider} (stub)` });
    }
    const user_id = uuidv4();
    user = await User.create({ user_id, name, email, provider });
    const jwtToken = createToken(user_id);
    res.json({ token: jwtToken, user: { user_id, name, email, total_points: 0, daily_calorie_goal: 2000, daily_protein_goal: 50 }, message: `Registered via ${provider} (stub)` });
  } catch (e) {
    res.status(500).json({ detail: e.message });
  }
});

app.get('/api/auth/me', auth, (req, res) => res.json(req.user));

// ---- Photo Routes ----
app.post('/api/photos/upload', auth, async (req, res) => {
  try {
    const { image } = req.body;
    const photo_id = uuidv4();
    await Photo.create({ photo_id, user_id: req.user.user_id, image_data: image });
    await User.updateOne({ user_id: req.user.user_id }, { $inc: { total_points: 1 } });
    await Reward.create({ user_id: req.user.user_id, points: 1, reason: 'Photo uploaded', photo_id, created_at: new Date() });
    res.json({ photo_id, message: 'Photo uploaded successfully', points_earned: 1 });
  } catch (e) {
    res.status(500).json({ detail: e.message });
  }
});

app.get('/api/photos', auth, async (req, res) => {
  const photos = await Photo.find({ user_id: req.user.user_id }).select('-_id -__v').sort({ created_at: -1 }).limit(100).lean();
  res.json(photos);
});

app.get('/api/photos/:id', auth, async (req, res) => {
  const photo = await Photo.findOne({ photo_id: req.params.id, user_id: req.user.user_id }).select('-_id -__v').lean();
  if (!photo) return res.status(404).json({ detail: 'Photo not found' });
  res.json(photo);
});

app.post('/api/photos/:id/analyze', auth, async (req, res) => {
  try {
    const photo = await Photo.findOne({ photo_id: req.params.id, user_id: req.user.user_id });
    if (!photo) return res.status(404).json({ detail: 'Photo not found' });

    const rawResponse = await analyzeFood(photo.image_data);
    let tags;
    let text = rawResponse.trim();
    if (text.startsWith('```')) {
      const lines = text.split('\n');
      text = lines.slice(1, -1).join('\n');
    }
    const start = text.indexOf('[');
    const end = text.lastIndexOf(']') + 1;
    if (start !== -1 && end > start) {
      tags = JSON.parse(text.substring(start, end));
    } else {
      tags = [{ name: 'Unidentified Food', description: text.substring(0, 200), calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }];
    }

    await Photo.updateOne({ photo_id: req.params.id }, { $set: { tags, analyzed: true } });
    res.json({ photo_id: req.params.id, tags, analyzed: true });
  } catch (e) {
    res.status(500).json({ detail: 'Analysis failed: ' + e.message });
  }
});

app.put('/api/photos/:id/tags', auth, async (req, res) => {
  const result = await Photo.updateOne({ photo_id: req.params.id, user_id: req.user.user_id }, { $set: { tags: req.body.tags } });
  if (result.matchedCount === 0) return res.status(404).json({ detail: 'Photo not found' });
  res.json({ message: 'Tags updated successfully' });
});

app.delete('/api/photos/:id', auth, async (req, res) => {
  const result = await Photo.deleteOne({ photo_id: req.params.id, user_id: req.user.user_id });
  if (result.deletedCount === 0) return res.status(404).json({ detail: 'Photo not found' });
  res.json({ message: 'Photo deleted successfully' });
});

// ---- Schedule Routes ----
app.post('/api/schedules', auth, async (req, res) => {
  try {
    const { meal_type, time, days, reminder_enabled } = req.body;
    const schedule_id = uuidv4();
    const sched = await Schedule.create({ schedule_id, user_id: req.user.user_id, meal_type, time, days, reminder_enabled: reminder_enabled !== false });
    const obj = sched.toObject();
    delete obj._id;
    delete obj.__v;
    res.json(obj);
  } catch (e) {
    res.status(500).json({ detail: e.message });
  }
});

app.get('/api/schedules', auth, async (req, res) => {
  const schedules = await Schedule.find({ user_id: req.user.user_id }).select('-_id -__v').sort({ time: 1 }).lean();
  res.json(schedules);
});

app.put('/api/schedules/:id', auth, async (req, res) => {
  const update = {};
  ['meal_type', 'time', 'days', 'reminder_enabled'].forEach((k) => {
    if (req.body[k] !== undefined) update[k] = req.body[k];
  });
  const result = await Schedule.updateOne({ schedule_id: req.params.id, user_id: req.user.user_id }, { $set: update });
  if (result.matchedCount === 0) return res.status(404).json({ detail: 'Schedule not found' });
  const updated = await Schedule.findOne({ schedule_id: req.params.id }).select('-_id -__v').lean();
  res.json(updated);
});

app.delete('/api/schedules/:id', auth, async (req, res) => {
  const result = await Schedule.deleteOne({ schedule_id: req.params.id, user_id: req.user.user_id });
  if (result.deletedCount === 0) return res.status(404).json({ detail: 'Schedule not found' });
  res.json({ message: 'Schedule deleted successfully' });
});

// ---- Rewards ----
app.get('/api/rewards', auth, async (req, res) => {
  const userData = await User.findOne({ user_id: req.user.user_id }).select('total_points').lean();
  const history = await Reward.find({ user_id: req.user.user_id }).select('-_id -__v').sort({ created_at: -1 }).limit(50).lean();
  res.json({ total_points: userData?.total_points || 0, history });
});

// ---- Profile ----
app.put('/api/profile', auth, async (req, res) => {
  const update = {};
  if (req.body.name) update.name = req.body.name;
  if (req.body.email) {
    const existing = await User.findOne({ email: req.body.email, user_id: { $ne: req.user.user_id } });
    if (existing) return res.status(400).json({ detail: 'Email already in use' });
    update.email = req.body.email;
  }
  if (!Object.keys(update).length) return res.status(400).json({ detail: 'No fields to update' });
  await User.updateOne({ user_id: req.user.user_id }, { $set: update });
  const updated = await User.findOne({ user_id: req.user.user_id }).select('-password_hash -__v -_id').lean();
  res.json(updated);
});

// ---- Tracking Routes ----
app.get('/api/tracking/daily', auth, async (req, res) => {
  try {
    const dateStr = req.query.date || new Date().toISOString().split('T')[0];
    const startOfDay = new Date(dateStr + 'T00:00:00.000Z');
    const endOfDay = new Date(dateStr + 'T23:59:59.999Z');

    const photos = await Photo.find({
      user_id: req.user.user_id,
      created_at: { $gte: startOfDay, $lte: endOfDay },
      analyzed: true,
    }).select('photo_id tags created_at').lean();

    let calories = 0, protein = 0, carbs = 0, fat = 0;
    const meals = [];

    photos.forEach((p) => {
      const mc = (p.tags || []).reduce((s, t) => s + (t.calories || 0), 0);
      const mp = (p.tags || []).reduce((s, t) => s + (t.protein || 0), 0);
      const mca = (p.tags || []).reduce((s, t) => s + (t.carbs || 0), 0);
      const mf = (p.tags || []).reduce((s, t) => s + (t.fat || 0), 0);
      calories += mc;
      protein += mp;
      carbs += mca;
      fat += mf;
      meals.push({ photo_id: p.photo_id, calories: mc, protein: mp, carbs: mca, fat: mf, created_at: p.created_at });
    });

    res.json({
      date: dateStr,
      calories, protein, carbs, fat,
      calorie_goal: req.user.daily_calorie_goal || 2000,
      protein_goal: req.user.daily_protein_goal || 50,
      meals,
    });
  } catch (e) {
    res.status(500).json({ detail: e.message });
  }
});

app.put('/api/tracking/goals', auth, async (req, res) => {
  const { daily_calorie_goal, daily_protein_goal } = req.body;
  const update = {};
  if (daily_calorie_goal !== undefined) update.daily_calorie_goal = daily_calorie_goal;
  if (daily_protein_goal !== undefined) update.daily_protein_goal = daily_protein_goal;
  await User.updateOne({ user_id: req.user.user_id }, { $set: update });
  const user = await User.findOne({ user_id: req.user.user_id }).select('-password_hash -__v -_id').lean();
  res.json(user);
});

app.get('/api/tracking/trends', auth, async (req, res) => {
  try {
    const period = req.query.period || 'week';
    const days = period === 'year' ? 365 : period === 'month' ? 30 : 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const photos = await Photo.find({
      user_id: req.user.user_id,
      created_at: { $gte: startDate },
      analyzed: true,
    }).select('tags created_at').lean();

    const dailyMap = {};
    photos.forEach((p) => {
      const dateKey = p.created_at.toISOString().split('T')[0];
      if (!dailyMap[dateKey]) dailyMap[dateKey] = { calories: 0, protein: 0, carbs: 0, fat: 0 };
      (p.tags || []).forEach((t) => {
        dailyMap[dateKey].calories += t.calories || 0;
        dailyMap[dateKey].protein += t.protein || 0;
        dailyMap[dateKey].carbs += t.carbs || 0;
        dailyMap[dateKey].fat += t.fat || 0;
      });
    });

    const data = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().split('T')[0];
      data.push({
        date: key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        calories: Math.round(dailyMap[key]?.calories || 0),
        protein: Math.round(dailyMap[key]?.protein || 0),
        carbs: Math.round(dailyMap[key]?.carbs || 0),
        fat: Math.round(dailyMap[key]?.fat || 0),
      });
    }

    res.json({ period, data, calorie_goal: req.user.daily_calorie_goal || 2000, protein_goal: req.user.daily_protein_goal || 50 });
  } catch (e) {
    res.status(500).json({ detail: e.message });
  }
});

// ---- Food Search Routes ----
app.get('/api/foods/search', auth, async (req, res) => {
  try {
    const q = req.query.q;
    if (!q) return res.json({ usda: [], custom: [] });

    // Search custom foods
    const customResults = await CustomFood.find({ name: { $regex: q, $options: 'i' } }).select('-_id -__v').limit(10).lean();

    // Search USDA
    let usdaResults = [];
    try {
      const usdaRes = await axios.get('https://api.nal.usda.gov/fdc/v1/foods/search', {
        params: { api_key: USDA_API_KEY, query: q, dataType: 'Survey (FNDDS)', pageSize: 10 },
        timeout: 8000,
      });
      usdaResults = (usdaRes.data.foods || []).map((food) => {
        const n = {};
        (food.foodNutrients || []).forEach((fn) => {
          if (fn.nutrientName === 'Energy') n.calories = Math.round(fn.value || 0);
          if (fn.nutrientName === 'Protein') n.protein = Math.round((fn.value || 0) * 10) / 10;
          if (fn.nutrientName === 'Carbohydrate, by difference') n.carbs = Math.round((fn.value || 0) * 10) / 10;
          if (fn.nutrientName === 'Total lipid (fat)') n.fat = Math.round((fn.value || 0) * 10) / 10;
          if (fn.nutrientName === 'Fiber, total dietary') n.fiber = Math.round((fn.value || 0) * 10) / 10;
        });
        return { source: 'usda', name: food.description, ...n, serving_size: '100g' };
      });
    } catch {
      // USDA API may fail silently
    }

    res.json({ usda: usdaResults, custom: customResults.map((f) => ({ ...f, source: 'custom' })) });
  } catch (e) {
    res.status(500).json({ detail: e.message });
  }
});

app.get('/api/foods/custom', auth, async (req, res) => {
  const foods = await CustomFood.find({}).select('-_id -__v').sort({ name: 1 }).lean();
  res.json(foods);
});

app.post('/api/foods/custom', auth, async (req, res) => {
  try {
    const { name, description, calories, protein, carbs, fat, fiber, serving_size, category } = req.body;
    const food_id = uuidv4();
    const food = await CustomFood.create({ food_id, name, description, calories, protein, carbs, fat, fiber, serving_size, category, created_by: req.user.user_id });
    const obj = food.toObject();
    delete obj._id;
    delete obj.__v;
    res.json(obj);
  } catch (e) {
    res.status(500).json({ detail: e.message });
  }
});

// ---- Start Server ----
app.listen(PORT, '0.0.0.0', () => console.log(`Aahara API running on port ${PORT}`));
