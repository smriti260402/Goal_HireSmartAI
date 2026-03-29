import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import Layout from '../components/Layout';
import { Upload, FileText, CheckCircle, Clock, Search, Trash2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';
import '../styles/ViewJob.css';

const SERVER_URL = 'http://localhost:5001';

const ViewJob = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [selectedResumes, setSelectedResumes] = useState([]);
  const [modalConfig, setModalConfig] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

  useEffect(() => {
    fetchJobDetails();
    fetchResumes();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      const res = await api.get(`/jobs/${id}`);
      setJob(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchResumes = async () => {
    try {
      const res = await api.get(`/resumes/${id}`);
      setResumes(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setSelectedFiles(Array.from(e.target.files));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('jobId', id);
    selectedFiles.forEach(file => {
      formData.append('resumes', file);
    });

    try {
      await api.post('/resumes/upload', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data'
        }
      });
      toast.success('Resumes uploaded and ranked!');
      setSelectedFiles([]);
      fetchResumes();
    } catch (err) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSelectResume = (resumeId) => {
    setSelectedResumes(prev => 
      prev.includes(resumeId) 
        ? prev.filter(id => id !== resumeId)
        : [...prev, resumeId]
    );
  };

  const handleSelectAll = () => {
    if (selectedResumes.length === resumes.length) {
      setSelectedResumes([]);
    } else {
      setSelectedResumes(resumes.map(r => r.id));
    }
  };

  const handleDeleteSingle = (resumeId) => {
    setModalConfig({
      isOpen: true,
      title: 'Delete Resume',
      message: 'Are you sure you want to delete this resume?',
      onConfirm: async () => {
        setModalConfig(prev => ({ ...prev, isOpen: false }));
        try {
          await api.delete(`/resumes/${resumeId}`);
          setSelectedResumes(prev => prev.filter(id => id !== resumeId));
          fetchResumes();
          toast.success('Resume deleted successfully');
        } catch (err) {
          toast.error('Failed to delete resume');
        }
      }
    });
  };

  const handleBulkDelete = () => {
    setModalConfig({
      isOpen: true,
      title: 'Delete Selected Resumes',
      message: `Are you sure you want to delete ${selectedResumes.length} resumes?`,
      onConfirm: async () => {
        setModalConfig(prev => ({ ...prev, isOpen: false }));
        try {
          await api.post('/resumes/bulk-delete', { ids: selectedResumes });
          setSelectedResumes([]);
          fetchResumes();
          toast.success(`${selectedResumes.length} resumes deleted successfully`);
        } catch (err) {
          toast.error('Bulk deletion failed');
        }
      }
    });
  };

  if (loading) return <Layout><p>Loading...</p></Layout>;
  if (!job) return <Layout><p>Job not found</p></Layout>;

  const topMatches = resumes.slice(0, 3);
  const allResumes = resumes;

  return (
    <Layout>
      <ConfirmModal 
        {...modalConfig} 
        onCancel={() => setModalConfig(prev => ({ ...prev, isOpen: false }))} 
      />
      <div className="job-header-card card">
        <h1>{job.title}</h1>
        <p className="description">{job.description}</p>
        <div className="skills-tags">
          {job.skills.split(',').map((skill, index) => (
            <span key={index} className="skill-tag">{skill.trim()}</span>
          ))}
        </div>
      </div>

      <div className="upload-section card">
        <h3>Upload Resumes (PDF/DOCX)</h3>
        <div className="upload-box">
          <input type="file" multiple accept=".pdf,.docx" onChange={handleFileChange} id="resume-upload" hidden />
          <label htmlFor="resume-upload" className="upload-label">
            <Upload size={32} />
            <span>{selectedFiles.length > 0 ? `${selectedFiles.length} files selected` : 'Click to select resumes'}</span>
          </label>
          <button onClick={handleUpload} className="btn-primary" disabled={uploading || selectedFiles.length === 0}>
            {uploading ? 'Processing ML Ranking...' : 'Upload & Rank'}
          </button>
        </div>
      </div>

      <div className="resumes-container">
        <section className="top-matches">
          <h3>Top Candidate Matches</h3>
          <div className="matching-grid">
            {topMatches.length > 0 ? topMatches.map((res, index) => (
              <div key={res.id} className="card match-card clickable-card" onClick={() => window.open(`${SERVER_URL}/${res.file_path}`, '_blank')}>
                <div className="match-score">
                  <span className="score">{(res.score * 100).toFixed(0)}%</span>
                  <span className="label">Match</span>
                </div>
                <div className="match-info">
                  <h4>{res.file_name} <ExternalLink size={14} /></h4>
                  <p>Status: <span className="status-good"><CheckCircle size={14} /> Ready</span></p>
                </div>
              </div>
            )) : <p className="empty-msg">No resumes uploaded yet.</p>}
          </div>
        </section>

        <section className="all-resumes card">
          <div className="section-header">
            <h3>All Uploaded Resumes</h3>
            {selectedResumes.length > 0 && (
              <button className="btn-danger-outline" onClick={handleBulkDelete}>
                <Trash2 size={16} /> Delete Selected ({selectedResumes.length})
              </button>
            )}
          </div>
          <table className="resume-table">
            <thead>
              <tr>
                <th width="40">
                  <input 
                    type="checkbox" 
                    checked={resumes.length > 0 && selectedResumes.length === resumes.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th>File Name</th>
                <th>Score</th>
                <th>Status</th>
                <th width="50">Action</th>
              </tr>
            </thead>
            <tbody>
              {allResumes.map(res => (
                <tr key={res.id} className={selectedResumes.includes(res.id) ? 'selected-row' : ''}>
                  <td>
                    <input 
                      type="checkbox" 
                      checked={selectedResumes.includes(res.id)}
                      onChange={() => handleSelectResume(res.id)}
                    />
                  </td>
                  <td><a href={`${SERVER_URL}/${res.file_path}`} target="_blank" rel="noopener noreferrer" className="file-link"><div className="file-info"><FileText size={16} /> {res.file_name} <ExternalLink size={12} /></div></a></td>
                  <td><b>{(res.score * 100).toFixed(0)}%</b></td>
                  <td><span className="status-tag">Ranked</span></td>
                  <td>
                    <button className="btn-icon-delete" onClick={() => handleDeleteSingle(res.id)} title="Delete Resume">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

    </Layout>
  );
};

export default ViewJob;
