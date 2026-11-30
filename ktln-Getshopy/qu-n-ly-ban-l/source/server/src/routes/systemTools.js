'use strict';
/**
 * GET /api/b2b/system-tools — danh sách giao diện web của hạ tầng kèm trạng thái (30/11/2026).
 * Mount dưới '/api/b2b' sau requireAdmin (index.js). Chi tiết: services/systemTools.js.
 */
const express = require('express');
const { createSystemTools } = require('../services/systemTools');

const router = express.Router();
const listTools = createSystemTools();

router.get('/system-tools', async (req, res) => {
  try {
    res.json(await listTools());
  } catch (err) {
    console.error('[system-tools]', err.message);
    res.status(500).json({ error: 'Không tải được danh sách công cụ' });
  }
});

module.exports = router;
