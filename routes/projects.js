const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { isLoggedIn } = require('../middleware/auth');

// All projects
router.get('/', isLoggedIn, async (req, res) => {
  const userId = req.session.userId;
  const projects = await Project.find({
    $or: [{ owner: userId }, { members: userId }]
  }).populate('owner', 'name').sort({ createdAt: -1 });
  res.render('projects/index', { projects, title: 'My Projects' });
});

// New project form
router.get('/new', isLoggedIn, (req, res) => {
  res.render('projects/new', { title: 'New Project' });
});

// Create project
router.post('/', isLoggedIn, async (req, res) => {
  try {
    const { name, description, color } = req.body;
    await Project.create({ name, description, color: color || '#6366f1', owner: req.session.userId, members: [req.session.userId] });
    req.flash('success', 'Project created!');
    res.redirect('/projects');
  } catch (err) {
    req.flash('error', 'Failed to create project.');
    res.redirect('/projects/new');
  }
});

// Project board (Trello-like)
router.get('/:id', isLoggedIn, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members', 'name email');
    if (!project) { req.flash('error', 'Project not found.'); return res.redirect('/projects'); }

    const tasks = await Task.find({ project: project._id })
      .populate('assignedTo', 'name')
      .populate('createdBy', 'name')
      .populate('comments.user', 'name')
      .sort({ createdAt: -1 });

    const todoTasks = tasks.filter(t => t.status === 'todo');
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress');
    const reviewTasks = tasks.filter(t => t.status === 'review');
    const doneTasks = tasks.filter(t => t.status === 'done');

    const allUsers = await User.find({}, 'name email');

    res.render('projects/board', {
      project, todoTasks, inProgressTasks, reviewTasks, doneTasks,
      allUsers, title: project.name
    });
  } catch (err) {
    res.redirect('/projects');
  }
});

// Edit project form
router.get('/:id/edit', isLoggedIn, async (req, res) => {
  const project = await Project.findById(req.params.id).populate('members', 'name email');
  res.render('projects/edit', { project, title: 'Edit Project' });
});

// Update project
router.put('/:id', isLoggedIn, async (req, res) => {
  const { name, description, color, status } = req.body;
  await Project.findByIdAndUpdate(req.params.id, { name, description, color, status });
  req.flash('success', 'Project updated!');
  res.redirect('/projects/' + req.params.id);
});

// Add member
router.post('/:id/members', isLoggedIn, async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) { req.flash('error', 'User not found.'); return res.redirect('/projects/' + req.params.id); }
    const project = await Project.findById(req.params.id);
    if (!project.members.includes(user._id)) {
      project.members.push(user._id);
      await project.save();
      await Notification.create({
        user: user._id,
        message: `You were added to project: ${project.name}`,
        link: `/projects/${project._id}`
      });
    }
    req.flash('success', `${user.name} added to project!`);
    res.redirect('/projects/' + req.params.id);
  } catch (err) {
    res.redirect('/projects/' + req.params.id);
  }
});

// Delete project
router.delete('/:id', isLoggedIn, async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (project.owner.toString() === req.session.userId.toString()) {
    await Task.deleteMany({ project: req.params.id });
    await Project.findByIdAndDelete(req.params.id);
    req.flash('success', 'Project deleted.');
  }
  res.redirect('/projects');
});

module.exports = router;
