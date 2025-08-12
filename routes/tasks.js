const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const Task = require('../models/Task');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'secretkey';

// Auth middleware
const auth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if(!authHeader) return res.status(401).json({ message: 'No token' });
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(payload.id);
    if(!req.user) return res.status(401).json({ message: 'Invalid token user' });
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Get tasks
router.get('/', auth, async (req, res) => {
  const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(tasks);
});

// Create task
router.post('/', auth, async (req, res) => {
  const { text } = req.body;
  if(!text) return res.status(400).json({ message: 'Text required' });
  const task = new Task({ user: req.user._id, text });
  await task.save();
  res.json(task);
});

// Toggle complete
router.patch('/:id', auth, async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if(!task) return res.status(404).json({ message: 'Not found' });
  task.completed = !task.completed;
  await task.save();
  res.json(task);
});

// Delete
router.delete('/:id', auth, async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if(!task) return res.status(404).json({ message: 'Not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;