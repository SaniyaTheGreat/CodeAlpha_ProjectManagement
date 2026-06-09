const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const { isLoggedIn } = require('../middleware/auth');

router.get('/', isLoggedIn, async (req, res) => {
  try {
    const userId = req.session.userId;
    const projects = await Project.find({
      $or: [{ owner: userId }, { members: userId }]
    }).populate('owner', 'name').sort({ createdAt: -1 });

    const myTasks = await Task.find({ assignedTo: userId, status: { $ne: 'done' } })
      .populate('project', 'name color').sort({ dueDate: 1 }).limit(5);

    const notifications = await Notification.find({ user: userId, read: false })
      .sort({ createdAt: -1 }).limit(5);

    // Stats
    const totalProjects = projects.length;
    const totalTasks = await Task.countDocuments({ assignedTo: userId });
    const doneTasks = await Task.countDocuments({ assignedTo: userId, status: 'done' });
    const overdueTasks = await Task.countDocuments({
      assignedTo: userId, dueDate: { $lt: new Date() }, status: { $ne: 'done' }
    });

    res.render('index', {
      projects, myTasks, notifications,
      totalProjects, totalTasks, doneTasks, overdueTasks,
      title: 'Dashboard'
    });
  } catch (err) {
    console.error(err);
    res.render('index', { projects: [], myTasks: [], notifications: [], totalProjects: 0, totalTasks: 0, doneTasks: 0, overdueTasks: 0, title: 'Dashboard' });
  }
});

// Mark notification as read
router.post('/notifications/:id/read', isLoggedIn, async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { read: true });
  res.redirect('back');
});

module.exports = router;
