import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { Briefcase, FileText, BarChart, Trash2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ totalJobs: 0, totalResumes: 0, topScore: 0 });
  const [modalConfig, setModalConfig] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await api.get('/jobs/all');
      setJobs(res.data);
      
      // Calculate basic stats for demo
      const totalJobs = res.data.length;
      setStats(prev => ({ ...prev, totalJobs }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = (id) => {
    setModalConfig({
      isOpen: true,
      title: 'Delete Job',
      message: 'Are you sure you want to delete this job?',
      onConfirm: async () => {
        setModalConfig(prev => ({ ...prev, isOpen: false }));
        try {
          await api.delete(`/jobs/${id}`);
          fetchJobs();
          toast.success('Job deleted successfully');
        } catch (err) {
          toast.error('Error deleting job');
        }
      }
    });
  };

  return (
    <Layout>
      <ConfirmModal 
        {...modalConfig} 
        onCancel={() => setModalConfig(prev => ({ ...prev, isOpen: false }))} 
      />
      <div className="stats-grid">
        <div className="card stat-card">
          <Briefcase className="icon violet" />
          <div className="stat-info">
            <span className="label">Total Jobs</span>
            <span className="value">{stats.totalJobs}</span>
          </div>
        </div>
        <div className="card stat-card">
          <FileText className="icon blue" />
          <div className="stat-info">
            <span className="label">Total Resumes</span>
            <span className="value">{stats.totalResumes}</span>
          </div>
        </div>
        <div className="card stat-card">
          <BarChart className="icon green" />
          <div className="stat-info">
            <span className="label">Top Match Score</span>
            <span className="value">{stats.topScore}%</span>
          </div>
        </div>
      </div>

      <div className="card table-card">
        <h3>Recent Jobs</h3>
        {jobs.length === 0 ? (
          <div className="empty-state">No jobs found. Create your first job!</div>
        ) : (
          <table className="jobs-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Created Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map(job => (
                <tr key={job.id}>
                  <td>{job.title}</td>
                  <td>{new Date(job.created_at).toLocaleDateString()}</td>
                  <td><span className={`badge ${job.status}`}>{job.status}</span></td>
                  <td className="actions">
                    <Link to={`/job/${job.id}`}><Eye size={18} /></Link>
                    <button onClick={() => handleDelete(job.id)} className="delete-btn"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </Layout>
  );
};

export default Dashboard;
