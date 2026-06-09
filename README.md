# 📋 TaskFlow — Project Management Tool
### CodeAlpha Full Stack Internship — Task 3

---

## 🚀 How to Run

### Step 1: Install dependencies
```
npm install
```

### Step 2: Start MongoDB
Make sure MongoDB is running on your machine.

### Step 3: Start the server
```
npm run dev
```

### Step 4: Open in browser
```
http://localhost:5000
```

---

## ✨ Features
- User Registration & Login
- Create & manage multiple projects
- Kanban board (To Do → In Progress → Review → Done)
- Create & assign tasks to team members
- Task priority (Low, Medium, High)
- Due dates with overdue detection
- Comments on tasks
- Add team members via email
- Real-time updates using Socket.io
- Real-time notifications
- Dashboard with stats

## 📁 Project Structure
```
projectmanager/
├── server.js
├── models/
│   ├── User.js
│   ├── Project.js
│   ├── Task.js
│   └── Notification.js
├── routes/
│   ├── index.js
│   ├── auth.js
│   ├── projects.js
│   └── tasks.js
├── middleware/auth.js
├── views/
│   ├── partials/
│   ├── auth/
│   ├── projects/
│   └── tasks/
└── public/css/style.css

## 📦 GitHub Upload
Name your repository: `CodeAlpha_ProjectManagement`
```
