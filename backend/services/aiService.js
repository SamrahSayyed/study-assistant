const axios = require('axios');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://127.0.0.1:5001';

/**
 * Communicates with the Python AI Engine.
 */
exports.analyzeSessions = async (sessions) => {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/analyze`, { sessions }, { timeout: 3000 });
    return { success: true, insights: response.data.insights || [] };
  } catch (error) {
    console.error('AI Service Error:', error.message);
    return { success: false, insights: [] };
  }
};
