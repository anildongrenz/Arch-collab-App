const express = require('express');
const router = express.Router();

// Simple admin endpoint to check AI facilitator status
router.get('/ai-status', (req, res) => {
  res.json({
    provider: process.env.LLM_PROVIDER || 'stub',
    responseProbability: process.env.AI_RESPONSE_PROBABILITY || 0.6,
    minMessages: process.env.AI_MIN_MESSAGES_BEFORE_RESPONSE || 3,
    maxContext: process.env.AI_MAX_CONTEXT_MESSAGES || 10,
    status: 'active',
    timestamp: new Date().toISOString()
  });
});

// Test AI facilitator endpoint
router.post('/test-ai', async (req, res) => {
  try {
    const aiService = require('../services/ai');
    const { message, teamCode } = req.body;
    
    if (!message || !teamCode) {
      return res.status(400).json({ error: 'Message and teamCode required' });
    }
    
    const response = await aiService.generateFacilitatorResponse(message, teamCode, []);
    res.json({ 
      success: true, 
      response,
      provider: process.env.LLM_PROVIDER || 'stub'
    });
  } catch (error) {
    res.status(500).json({ 
      error: error.message, 
      provider: process.env.LLM_PROVIDER || 'stub'
    });
  }
});

module.exports = router;