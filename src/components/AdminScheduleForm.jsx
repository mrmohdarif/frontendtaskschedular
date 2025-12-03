import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function AdminScheduleForm({ adminId }) {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    assignedTo: '',
    title: '',
    message: '',
    scheduledAt: ''
  });

  useEffect(() => {
    api.get('/users').then(r => setUsers(r.data)).catch(err => console.error(err));
  }, []);

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.assignedTo || !form.title || !form.scheduledAt) {
      alert('Fill required fields');
      return;
    }
    // convert datetime-local to ISO (browser gives local)
    const scheduledAt = new Date(form.scheduledAt).toISOString();

    const payload = {
      title: form.title,
      message: form.message,
      assignedTo: form.assignedTo,
      assignedBy: adminId,
      scheduledAt
    };

    try {
      await api.post('/tasks', payload);
      alert('Task scheduled');
      setForm({ assignedTo: '', title: '', message: '', scheduledAt: '' });
    } catch (err) {
      console.error(err);
      alert('Error scheduling task');
    }
  }
console.log(users);
  return (
    <form onSubmit={submit}>
      <label>Assign To</label>
      <select name="assignedTo" value={form.assignedTo} onChange={onChange} required>
        <option value="">-- Select user --</option>
        {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
      </select>

      <label>Title</label>
      <input name="title" value={form.title} onChange={onChange} required />

      <label>Message</label>
      <textarea name="message" value={form.message} onChange={onChange} />

      <label>Scheduled (local)</label>
      <input name="scheduledAt" type="datetime-local" value={form.scheduledAt} onChange={onChange} required />

      <button type="submit">Send</button>
    </form>
  );
}
