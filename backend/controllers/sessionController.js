const Session = require('../models/Session');
const aiService = require('../services/aiService');
const fallbackInsights = require('../utils/fallbackInsights');

exports.createSession = async (req, res) => {
  try {
    const { subject, duration, startTime, focusScore, userId, distractionCount, breakDuration, sessionType } = req.body;
    const session = new Session({
      userId: userId || 'user_1',
      subject,
      duration,
      startTime,
      focusScore,
      distractionCount,
      breakDuration,
      sessionType
    });
    
    await session.save();
    res.status(201).json({ success: true, data: session });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getSessions = async (req, res) => {
  try {
    const sessions = await Session.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: sessions });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const sessions = await Session.find();
    if (sessions.length === 0) return res.status(200).json({ success: true, data: { totalTime: 0, averageFocus: 0, totalSessions: 0 }});

    const totalTime = sessions.reduce((acc, curr) => acc + curr.duration, 0);
    const averageFocus = (sessions.reduce((acc, curr) => acc + curr.focusScore, 0) / sessions.length).toFixed(1);
    
    const timeSlots = { Morning: 0, Afternoon: 0, Evening: 0, Night: 0 };
    sessions.forEach(session => {
      const hour = new Date(session.startTime).getHours();
      if (hour >= 5 && hour < 12) timeSlots.Morning += session.duration;
      else if (hour >= 12 && hour < 17) timeSlots.Afternoon += session.duration;
      else if (hour >= 17 && hour < 21) timeSlots.Evening += session.duration;
      else timeSlots.Night += session.duration;
    });
    const bestTimeSlot = Object.keys(timeSlots).reduce((a, b) => timeSlots[a] > timeSlots[b] ? a : b);

    res.status(200).json({ 
      success: true, 
      data: { totalTime, averageFocus: parseFloat(averageFocus), totalSessions: sessions.length, bestTimeSlot }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getInsights = async (req, res) => {
  try {
    const sessions = await Session.find();
    if (sessions.length === 0) {
      return res.status(200).json({ success: true, data: ["Start studying to get insights!"] });
    }

    // Try AI Service
    const aiResponse = await aiService.analyzeSessions(sessions);
    if (aiResponse.success) {
      return res.status(200).json({ success: true, data: aiResponse.insights, fallback: false });
    }

    // Fallback logic
    console.log('Using fallback Rule-Based engine');
    const insights = fallbackInsights.generateFallbackInsights(sessions);
    return res.status(200).json({ success: true, data: insights, fallback: true });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
