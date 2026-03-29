import React, { useState } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';
import '../styles/CreateJob.css';

const CreateJob = () => {
  const [form, setForm] = useState({ title: '', description: '', skills: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSave = async (status) => {
    setLoading(true);
    try {
      const endpoint = status === 'active' ? '/jobs/create' : '/jobs/save-draft';
      await api.post(endpoint, form);
      toast.success(status === 'active' ? 'Job published!' : 'Draft saved!');
      navigate('/');
    } catch (err) {
      toast.error('Error saving job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="card form-card">
        <h2>Create New Job Post</h2>
        <div className="form-group">
          <label>Job Title</label>
          <input type="text" placeholder="e.g. Senior Frontend Developer" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Job Description</label>
          <textarea placeholder="Describe the role..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Required Skills (Comma separated)</label>
          <input type="text" placeholder="e.g. React, Node.js, Python" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
        </div>
        <div className="form-actions">
          <button onClick={() => handleSave('draft')} className="btn-secondary" disabled={loading}>Save as Draft</button>
          <button onClick={() => handleSave('active')} className="btn-primary" disabled={loading}>Publish Job</button>
        </div>
      </div>
    </Layout>
  );
};

export default CreateJob;
