/**
 * Rule-based fallback insight generation when the AI engine is unreachable.
 */
exports.generateFallbackInsights = (sessions) => {
  const insights = [];
  if (sessions.length === 0) return insights;

  // Basic average calculation
  const avgFocus = sessions.reduce((acc, curr) => acc + curr.focusScore, 0) / sessions.length;
  
  if (avgFocus >= 8) {
    insights.push("Great job! Your average focus score is excellent.");
  } else if (avgFocus >= 5) {
    insights.push("Your focus is steady, but there's room for improvement.");
  } else {
    insights.push("Try taking more breaks to improve your focus score.");
  }

  // Analyze mostly studied subject
  const subjectMap = {};
  sessions.forEach(s => {
    if (!subjectMap[s.subject]) subjectMap[s.subject] = { duration: 0, count: 0 };
    subjectMap[s.subject].duration += s.duration;
    subjectMap[s.subject].count += 1;
  });

  const mostStudiedSubject = Object.keys(subjectMap).reduce((a, b) => 
    subjectMap[a].duration > subjectMap[b].duration ? a : b
  );
  insights.push(`You spend the most time studying ${mostStudiedSubject}.`);

  // Try short vs long study sessions focus comparison
  const shortSessions = sessions.filter(s => s.duration <= 30);
  const longSessions = sessions.filter(s => s.duration > 30);
  
  const shortFocus = shortSessions.length ? shortSessions.reduce((a, b) => a + b.focusScore, 0) / shortSessions.length : 0;
  const longFocus = longSessions.length ? longSessions.reduce((a, b) => a + b.focusScore, 0) / longSessions.length : 0;

  if (shortFocus > longFocus && shortSessions.length > 0 && longSessions.length > 0) {
    insights.push("You tend to have higher focus in shorter sessions.");
  } else if (longFocus > shortFocus && shortSessions.length > 0 && longSessions.length > 0) {
    insights.push("Longer sessions seem to work well for you!");
  }

  // Distraction awareness fallback
  const totalDistractions = sessions.reduce((acc, curr) => acc + (curr.distractionCount || 0), 0);
  if (totalDistractions > sessions.length * 2) {
    insights.push("Rule-based analysis noticed high distractions. Keep your phone away during deep work!");
  }

  return insights;
};
