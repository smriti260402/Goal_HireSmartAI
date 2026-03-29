const fs = require('fs');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const axios = require('axios');
const db = require('../models/db');
require('dotenv').config();

const extractText = async (filePath) => {
  const extension = filePath.split('.').pop().toLowerCase();
  if (extension === 'pdf') {
    try {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdf(dataBuffer);
      return data.text;
    } catch (error) {
      console.error(`Warning: Failed to parse PDF ${filePath}:`, error.message);
      return ''; // Return empty text so the upload can proceed instead of crashing
    }
  } else if (extension === 'docx') {
    try {
      const result = await mammoth.extractRawText({ path: filePath });
      return result ? result.value : '';
    } catch (error) {
      console.error(`Warning: Failed to parse DOCX ${filePath}:`, error.message);
      return '';
    }
  }
  return '';
};

exports.uploadResumes = async (req, res) => {
  const { jobId } = req.body;
  const files = req.files;

  if (!files || files.length === 0) {
    return res.status(400).json({ message: 'No files uploaded' });
  }

  try {
    // 1. Get job description
    const [jobs] = await db.execute('SELECT description FROM Jobs WHERE id = ?', [jobId || null]);
    if (!jobs || jobs.length === 0) return res.status(404).json({ message: 'Job not found' });
    const jobDescription = jobs[0] ? jobs[0].description : '';

    // 2. Extract text from each resume
    const resumeTexts = [];
    const resumeData = [];
    for (const file of files) {
      const text = await extractText(file.path);
      resumeTexts.push(text);
      resumeData.push({
        file_name: file.originalname,
        file_path: file.path,
        job_id: jobId
      });
    }

    // 3. Call ML API for ranking
    const mlResponse = await axios.post(`${process.env.ML_SERVICE_URL}/rank`, {
      job_description: jobDescription,
      resumes: resumeTexts
    });

    // The ML API returns a 'results' array sorted by score, containing the real index in 'resume_id'
    const mlResults = mlResponse.data && Array.isArray(mlResponse.data.results) ? mlResponse.data.results : [];
    mlResults.sort((a, b) => (a.resume_id || 0) - (b.resume_id || 0));
    
    // Fallback if results are shorter than resumes
    const scores = [];
    for (let i = 0; i < resumeData.length; i++) {
        let sc = 0;
        if (i < mlResults.length && mlResults[i]) {
            sc = mlResults[i].final_score || 0;
        }
        scores.push(sc);
    }

    // 4. Save to database
    for (let i = 0; i < resumeData.length; i++) {
        await db.execute(
            'INSERT INTO Resumes (file_name, file_path, job_id, score) VALUES (?, ?, ?, ?)',
            [resumeData[i].file_name, resumeData[i].file_path, jobId, scores[i] || 0]
        );
    }

    res.status(200).json({ message: 'Resumes uploaded and ranked successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error processing resumes', error: err.message });
  }
};

exports.getResumesByJobId = async (req, res) => {
  const { jobId } = req.params;
  try {
    const [rows] = await db.execute(
      'SELECT * FROM Resumes WHERE job_id = ? ORDER BY score DESC',
      [jobId]
    );
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching resumes', error: err.message });
  }
};

exports.deleteResume = async (req, res) => {
  const { id } = req.params;
  try {
    // 1. Find resume to get file path
    const [rows] = await db.execute('SELECT file_path FROM Resumes WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Resume not found' });

    const filePath = rows[0].file_path;

    // 2. Delete file from filesystem
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // 3. Delete from database
    await db.execute('DELETE FROM Resumes WHERE id = ?', [id]);

    res.status(200).json({ message: 'Resume deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting resume', error: err.message });
  }
};

exports.bulkDeleteResumes = async (req, res) => {
  const { ids } = req.body; // Expecting an array of IDs
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ message: 'No IDs provided for deletion' });
  }

  try {
    // 1. Get all file paths for the IDs
    const [rows] = await db.query('SELECT file_path FROM Resumes WHERE id IN (?)', [ids]);

    // 2. Delete files from filesystem
    rows.forEach(row => {
      if (fs.existsSync(row.file_path)) {
        fs.unlinkSync(row.file_path);
      }
    });

    // 3. Delete from database
    await db.query('DELETE FROM Resumes WHERE id IN (?)', [ids]);

    res.status(200).json({ message: `${ids.length} resumes deleted successfully` });
  } catch (err) {
    res.status(500).json({ message: 'Error performing bulk deletion', error: err.message });
  }
};
