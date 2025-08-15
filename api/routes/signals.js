const express = require('express');
const router = express.Router();
const live = require('../../public/api/signals/live.json');
const history = require('../../public/api/signals/history.json');

router.get('/live', (req, res) => res.json(live));
router.get('/history', (req, res) => res.json(history));
router.post('/subscribe', (req, res) => res.json({ success: true }));

module.exports = router;


