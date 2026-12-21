const express = require('express');
const {
  getStockLogs,
  createStockLog,
} = require('../controllers/stockLogController');

const router = express.Router();

router.get('/', getStockLogs);
router.post('/', createStockLog);

module.exports = router;
