import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';
import { Upload, FileText, Loader2, ExternalLink } from 'lucide-react';
import '../styles/UploadScore.css';

const SERVER_URL = 'http://localhost:5001';

const UploadScore = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [files, setFiles] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState([]);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await api.get('/jobs/all');
      setJobs(res.data);
    } catch (err) {
      toast.error('Failed to fetch jobs');
    }
  };

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleAnalyze = async () => {
    if (!selectedJob) return toast.error('Please select a job first');
    if (files.length === 0) return toast.error('Please upload at least one resume');

    setAnalyzing(true);
    const formData = new FormData();
    formData.append('jobId', selectedJob);
    files.forEach(file => {
      formData.append('resumes', file);
    });

    try {
      // 1. Upload & Rank existing API logic handles everything natively
      await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      // 2. Fetch all resumes for the job, which returns them sorted desc by score natively
      const res = await api.get(`/resumes/${selectedJob}`);
      setResults(res.data);
      setFiles([]); // Clear file input
      
      toast.success('Analysis complete!');
    } catch (err) {
      toast.error('Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <Layout>
      <div className="upload-score-container">
        
        {/* LEFT PANEL: Controls */}
        <section className="controls-panel card">
          <h2>Resume Analysis</h2>
          <p className="subtitle">Upload resumes and instantly see ML-ranked matches against a job description.</p>
          
          <div className="form-group slide-in">
            <label>1. Select Job</label>
            <select 
              value={selectedJob} 
              onChange={(e) => setSelectedJob(e.target.value)}
              className="job-select"
            >
              <option value="" disabled>-- Choose a job position --</option>
              {jobs.map(job => (
                <option key={job.id} value={job.id}>{job.title}</option>
              ))}
            </select>
          </div>

          <div className="form-group slide-in" style={{ animationDelay: '0.1s' }}>
            <label>2. Upload Resumes (PDF/DOCX)</label>
            <div className="upload-dropzone">
              <input 
                type="file" 
                multiple 
                accept=".pdf,.docx" 
                onChange={handleFileChange} 
                id="file-upload" 
                hidden 
              />
              <label htmlFor="file-upload" className="dropzone-label">
                <Upload size={40} className="upload-icon" />
                <span className="dropzone-text">
                  {files.length > 0 ? `${files.length} file(s) ready` : 'Click to browse files'}
                </span>
                {files.length > 0 && (
                  <div className="file-list-preview">
                    {files.slice(0, 3).map((f, i) => (
                      <div key={i} className="mini-file"><FileText size={14}/> {f.name}</div>
                    ))}
                    {files.length > 3 && <span className="more-files">+{files.length - 3} more</span>}
                  </div>
                )}
              </label>
            </div>
          </div>

          <button 
            className="btn-primary analyze-btn slide-in" 
            style={{ animationDelay: '0.2s' }}
            onClick={handleAnalyze} 
            disabled={analyzing || !selectedJob || files.length === 0}
          >
            {analyzing ? (
              <span className="flex-center"><Loader2 className="spinner" size={18} /> Analyzing Resumes...</span>
            ) : (
              'Analyze Resumes'
            )}
          </button>
        </section>

        {/* RIGHT PANEL: Results */}
        <section className="results-panel card">
          <h3>Analysis Results</h3>
          
          {results.length === 0 && !analyzing && (
            <div className="empty-results">
              <div className="empty-icon-wrapper">
                <FileText size={48} className="empty-icon-svg" />
              </div>
              <p>Upload resumes to see ranked results</p>
            </div>
          )}

          {analyzing && (
            <div className="analyzing-state">
              <Loader2 className="large-spinner" size={64} />
              <p>Extracting text and running ML ranking model...</p>
            </div>
          )}

          {results.length > 0 && !analyzing && (
            <div className="results-table-container fade-in">
              <table className="results-table">
                <thead>
                  <tr>
                    <th width="60">Rank</th>
                    <th>Candidate Resume</th>
                    <th width="120">Match Score</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((res, index) => {
                    const scorePercent = (res.score * 100).toFixed(0);
                    const isTopThree = index < 3;
                    return (
                      <tr key={res.id} className={isTopThree ? 'highlighted-row' : ''}>
                        <td className="rank-cell">
                          {isTopThree ? (
                            <span className={`medal medal-${index + 1}`}>#{index + 1}</span>
                          ) : (
                            <span className="rank-number">{index + 1}</span>
                          )}
                        </td>
                        <td>
                          <a 
                            href={`${SERVER_URL}/${res.file_path}`} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="candidate-link"
                          >
                            <FileText size={16} /> 
                            <span>{res.file_name}</span>
                            <ExternalLink size={12} className="ext-icon" />
                          </a>
                        </td>
                        <td>
                          <div className="score-container">
                            <span className="score-text">{scorePercent}%</span>
                            <div className="progress-bg">
                              <div 
                                className={`progress-bar ${scorePercent >= 75 ? 'excellent' : scorePercent >= 50 ? 'good' : 'fair'}`} 
                                style={{ width: `${scorePercent}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </Layout>
  );
};

export default UploadScore;
