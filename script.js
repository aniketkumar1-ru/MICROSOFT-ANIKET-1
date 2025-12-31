const API_BASE = 'http://localhost:3000/api';

async function fetchJSON(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function daysUntil(dateStr) {
  const today = new Date();
  const due = new Date(dateStr);
  return Math.floor((due - today) / (1000 * 60 * 60 * 24));
}

async function loadReminders() {
  const list = document.getElementById('reminderList');
  list.innerHTML = '<small>Loading...</small>';

  try {
    const reminders = await fetchJSON(`${API_BASE}/reminders`);
    list.innerHTML = '';

    if (reminders.length === 0) {
      list.innerHTML = '<small>No reminders yet. Add one above.</small>';
      return;
    }

    reminders.forEach(r => {
      const days = daysUntil(r.dueDate);
      const item = document.createElement('div');
      item.className = 'item';

      const statusBadge = document.createElement('span');
      statusBadge.className = `badge ${days < 0 ? 'danger' : ''}`;
      statusBadge.textContent = days < 0 ? 'Past due' : `${days} days left`;

      item.innerHTML = `
        <div><strong>${r.assignment}</strong><br><small>${r.studentName} • ${r.email}</small></div>
        <div>Due: ${r.dueDate}</div>
        <div>${r.reminderSent ? 'Reminder sent' : 'Pending'}</div>
      `;
      item.appendChild(statusBadge);
      list.appendChild(item);
    });
  } catch (err) {
    list.innerHTML = `<small style="color:#ef4444">Failed to load reminders: ${err.message}</small>`;
  }
}

document.getElementById('reminderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const studentName = document.getElementById('studentName').value.trim();
  const email = document.getElementById('email').value.trim();
  const assignment = document.getElementById('assignment').value.trim();
  const dueDate = document.getElementById('dueDate').value;

  if (!studentName || !email || !assignment || !dueDate) return;

  try {
    const res = await fetchJSON(`${API_BASE}/reminders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentName, email, assignment, dueDate })
    });
    alert(res.message || 'Reminder added');
    e.target.reset();
    loadReminders();
  } catch (err) {
    alert(`Failed to add reminder: ${err.message}`);
  }
});

document.getElementById('sendNow').addEventListener('click', async () => {
  try {
    const res = await fetchJSON(`${API_BASE}/send-reminders`, { method: 'POST' });
    alert(`Processed ${res.count} reminders`);
    loadReminders();
  } catch (err) {
    alert(`Failed to send reminders: ${err.message}`);
  }
});

loadReminders();
