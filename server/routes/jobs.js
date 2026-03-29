const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobs');
const verifyToken = require('../middleware/auth');

router.post('/create', verifyToken, jobController.createJob);
router.post('/save-draft', verifyToken, jobController.saveDraft);
router.get('/all', verifyToken, jobController.getAllJobs);
router.get('/:id', verifyToken, jobController.getJobById);
router.delete('/:id', verifyToken, jobController.deleteJob);

module.exports = router;
