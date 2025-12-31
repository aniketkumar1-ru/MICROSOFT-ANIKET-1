const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Schema & model
const ReminderSchema = new mongoose.Schema({
  studentName: { type: String, required: true },
  email: { type: String, required: true },
  assignment: { type: String, required: true },
  dueDate: { type: String, required: true }, // YYYY-MM-DD
  reminderSent: { type: Boolean, default: false }
}, { timestamps: true });

const Reminder = mongoose.model('Reminder', ReminderSchema);

// Nodemailer transporter (switch to real SMTP if needed)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// API: health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// API: list reminders
app.get('/api/reminders', async (req, res) => {
  const reminders = await Reminder.find().sort({ dueDate: 1 });
  res.json(reminders);
});

// API: add reminder
app.post('/api/reminders', async (req, res) => {
  try {
    const { studentName, email, assignment, dueDate } = req.body;
    if (!studentName || !email || !assignment || !dueDate) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    const reminder = new Reminder({ studentName, email, assignment, dueDate });
    await reminder.save();
    res.json({ message: 'Reminder added successfully', reminder });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// API: trigger reminders manually
app.post('/api/send-reminders', async (req, res) => {
  try {
    const today = new Date();
    const pending = await Reminder.find({ reminderSent: false });

    const toNotify = pending.filter(r => {
      const due = new Date(r.dueDate);
      const diffDays = Math.floor((due - today) / (1000 * 60 * 60 * 24));
      return diffDays <= 2 && diffDays >= 0;
    });

    for (const r of toNotify) {
      // Simulate email sending (log). To enable real email, uncomment sendMail.
      console.log(`📧 Sending reminder to ${r.email} for "${r.assignment}" (Due: ${r.dueDate})`);

      // await transporter.sendMail({
      //   from: process.env.EMAIL_USER,
      //   to: r.email,
      //   subject: `Reminder: ${r.assignment} due on ${r.dueDate}`,
      //   text: `Hi ${r.studentName},\n\nThis is a reminder that "${r.assignment}" is due on ${r.dueDate}.\n\nGood luck!\n`
      // });

      r.reminderSent = true;
      await r.save();
    }

    res.json({ message: 'Reminders processed', count: toNotify.length });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Auto-check every hour
setInterval(async () => {
  try {
    const today = new Date();
    const pending = await Reminder.find({ reminderSent: false });

    for (const r of pending) {
      const due = new Date(r.dueDate);
      const diffDays = Math.floor((due - today) / (1000 * 60 * 60 * 24));
      if (diffDays <= 2 && diffDays >= 0) {
        console.log(`📧 [Auto] Reminder for ${r.email} — "${r.assignment}" due ${r.dueDate}`);
        r.reminderSent = true;
        await r.save();
      }
    }
  } catch (err) {
    console.error('Auto-check error:', err.message);
  }
}, 1000 * 60 * 60); // hourly

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
