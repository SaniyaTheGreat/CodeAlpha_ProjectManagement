const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { isLoggedIn } = require('../middleware/auth');

// Create task
router.post('/', isLoggedIn, async (req, res) => {
  try {
    const { title, description, projectId, assignedTo, priority, dueDate, status } = req.body;
    const task = await Task.create({
      title, description, project: projectId,
      assignedTo: assignedTo || null,
      priority, dueDate: dueDate || null,
      status: status || 'todo',
      createdBy: req.session.userId
    });
    // Notify assigned user
    if (assignedTo && assignedTo !== req.session.userId.toString()) {
      await Notification.create({
        user: assignedTo,
        message: `You were assigned a new task: ${title}`,
        link: `/projects/${projectId}`
      });
    }
    req.flash('success', 'Task created!');
    res.redirect('/projects/' + projectId);
  } catch (err) {
    req.flash('error', 'Failed to create task.');
    res.redirect('back');
  }
});

// Update task status (drag & drop / quick update)
router.post('/:id/status', isLoggedIn, async (req, res) => {
  try {
    const { status, projectId } = req.body;
    await Task.findByIdAndUpdate(req.params.id, { status });
    res.redirect('/projects/' + projectId);
  } catch (err) {
    res.redirect('back');
  }
});

// Update full task
router.put('/:id', isLoggedIn, async (req, res) => {
  try {
    const { title, description, assignedTo, priority, dueDate, status, projectId } = req.body;
    const task = await Task.findByIdAndUpdate(req.params.id, {
      title, description,
      assignedTo: assignedTo || null,
      priority, dueDate: dueDate || null, status
    }, { new: true });
    // Notify assigned user
    if (assignedTo && assignedTo !== req.session.userId.toString()) {
      await Notification.create({
        user: assignedTo,
        message: `Task updated and assigned to you: ${title}`,
        link: `/projects/${projectId}`
      });
    }
    req.flash('success', 'Task updated!');
    res.redirect('/projects/' + projectId);
  } catch (err) {
    res.redirect('back');
  }
});

// Add comment
router.post('/:id/comment', isLoggedIn, async (req, res) => {
  try {
    const { text, projectId } = req.body;
    const task = await Task.findById(req.params.id).populate('assignedTo');
    task.comments.push({ user: req.session.userId, text });
    await task.save();
    // Notify task assignee
    if (task.assignedTo && task.assignedTo._id.toString() !== req.session.userId.toString()) {
      await Notification.create({
        user: task.assignedTo._id,
        message: `New comment on your task: ${task.title}`,
        link: `/projects/${projectId}`
      });
    }
    res.redirect('/projects/' + projectId);
  } catch (err) {
    res.redirect('back');
  }
});

// Delete task
router.delete('/:id', isLoggedIn, async (req, res) => {
  const task = await Task.findById(req.params.id);
  const projectId = task.project;
  await Task.findByIdAndDelete(req.params.id);
  req.flash('success', 'Task deleted.');
  res.redirect('/projects/' + projectId);
});

module.exports = router;
