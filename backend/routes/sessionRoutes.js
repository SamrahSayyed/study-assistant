const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const focusController = require('../controllers/focusController');
const schedulerController = require('../controllers/schedulerController');
const subjectController = require('../controllers/subjectController');

// Store study session
router.post('/sessions', sessionController.createSession);

// Fetch all sessions
router.get('/sessions', sessionController.getSessions);

// Fetch aggregated data
router.get('/analytics', sessionController.getAnalytics);

// AI & Insights
router.get('/insights', sessionController.getInsights);

// V2 Focus Engine
router.get('/focus-analysis', focusController.getFocusAnalysis);

// Subject Management
router.get('/subjects', subjectController.getSubjects);
router.post('/subjects', subjectController.addSubject);
router.delete('/subjects/:id', subjectController.deleteSubject);

// V2 Smart Scheduler
router.post('/generate-schedule', schedulerController.generateSchedule);
router.get('/schedule', schedulerController.getLatestSchedule);
router.put('/schedule/:id/item/:itemId', schedulerController.toggleScheduleItem);

module.exports = router;
