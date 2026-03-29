const express = require('express');
const router = express.Router();
const resumeController = require('../controllers/resumes');
const verifyToken = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

router.post('/upload', verifyToken, upload.array('resumes'), resumeController.uploadResumes);
router.post('/bulk-delete', verifyToken, resumeController.bulkDeleteResumes);
router.get('/:jobId', verifyToken, resumeController.getResumesByJobId);
router.delete('/:id', verifyToken, resumeController.deleteResume);

module.exports = router;
