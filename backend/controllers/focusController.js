const Session = require('../models/Session');

exports.getFocusAnalysis = async (req, res) => {
  try {
    const { type } = req.query;
    let query = {};
    if (type && type !== 'all') {
      query.sessionType = type;
    }
    const sessions = await Session.find(query);
    if (!sessions.length) {
      return res.status(200).json({ 
        success: true, 
        data: { 
          heatmap: [], 
          subjectTrends: [], 
          currentStreak: 0, 
          bestTime: 'N/A',
          summary: { all: 0, deepwork: 0, revision: 0 }
        } 
      });
    }

    // 1. Heatmap: Time vs Productivity (avg focus per hour of day)
    // Structure: Array of { hour: number, avgFocus: number, weight: number }
    const heatmapMap = {}; // hour -> sumFocus, count
    sessions.forEach(s => {
      const hour = new Date(s.startTime).getHours();
      if (!heatmapMap[hour]) heatmapMap[hour] = { sum: 0, count: 0 };
      heatmapMap[hour].sum += s.focusScore;
      heatmapMap[hour].count += 1;
    });

    const heatmap = Object.keys(heatmapMap).map(hr => ({
      hour: parseInt(hr),
      avgFocus: parseFloat((heatmapMap[hr].sum / heatmapMap[hr].count).toFixed(1)),
      count: heatmapMap[hr].count
    }));

    // Find best study time based on highest avgFocus with at least decent count
    let bestTime = 'N/A';
    if (heatmap.length > 0) {
      const best = heatmap.reduce((a, b) => a.avgFocus > b.avgFocus ? a : b);
      bestTime = `${best.hour}:00 - ${best.hour + 1}:00`;
    }

    // 2. Average focus score per subject
    const subjectMap = {};
    sessions.forEach(s => {
      if (!subjectMap[s.subject]) subjectMap[s.subject] = { sum: 0, count: 0 };
      subjectMap[s.subject].sum += s.focusScore;
      subjectMap[s.subject].count += 1;
    });

    const subjectTrends = Object.keys(subjectMap).map(subj => ({
      name: subj,
      avgFocus: parseFloat((subjectMap[subj].sum / subjectMap[subj].count).toFixed(1))
    }));

    // 3. Consistency Streak
    const dates = sessions.map(s => new Date(s.startTime).toISOString().split('T')[0]);
    const uniqueDates = [...new Set(dates)].sort((a,b) => new Date(b) - new Date(a));
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0,0,0,0);
    
    let datePointer = new Date(today);
    for (let i = 0; i < 365; i++) {
        const dStr = datePointer.toISOString().split('T')[0];
        if (uniqueDates.includes(dStr)) {
            currentStreak++;
            datePointer.setDate(datePointer.getDate() - 1);
        } else if (i === 0) {
            datePointer.setDate(datePointer.getDate() - 1);
        } else {
            break;
        }
    }

    // 4. Global Counts for Tabs
    const allTotalSessions = await Session.find({});
    const summary = {
      all: allTotalSessions.length,
      deepwork: allTotalSessions.filter(s => s.sessionType === 'deep work').length,
      revision: allTotalSessions.filter(s => s.sessionType === 'revision').length
    };

    res.status(200).json({
      success: true,
      data: {
        summary,
        heatmap,
        subjectTrends,
        currentStreak,
        bestTime
      }
    });

  } catch (error) {
    console.error("Focus Analysis Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};
