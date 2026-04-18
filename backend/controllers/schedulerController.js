const Session = require('../models/Session');
const Schedule = require('../models/Schedule');

exports.generateSchedule = async (req, res) => {
  try {
    const { subjects = [], timeSlots = [] } = req.body;
    
    if (!subjects.length || !timeSlots.length) {
      return res.status(400).json({ success: false, error: 'Subjects and timeSlots required' });
    }

    const allSessions = await Session.find({});
    
    const subjectStats = subjects.map(sub => ({
      name: sub,
      avgFocus: 5, 
      count: 0
    }));

    allSessions.forEach(s => {
      const match = subjectStats.find(st => st.name === s.subject);
      if (match) {
        match.avgFocus = ((match.avgFocus * match.count) + s.focusScore) / (match.count + 1);
        match.count++;
      }
    });

    const hourStats = {}; 
    allSessions.forEach(s => {
       const hr = new Date(s.startTime).getHours();
       if (!hourStats[hr]) hourStats[hr] = { sum: 0, count: 0 };
       hourStats[hr].sum += s.focusScore;
       hourStats[hr].count += 1;
    });

    const parsedSlots = timeSlots.map(slotStr => {
      const [time, modifier] = slotStr.split(' ');
      let [hours, minutes] = time.split(':');
      let hr = parseInt(hours, 10);
      if (modifier === 'PM' && hr < 12) hr += 12;
      if (modifier === 'AM' && hr === 12) hr = 0;

      let historicalFocus = 5; 
      if (hourStats[hr] && hourStats[hr].count > 0) {
        historicalFocus = hourStats[hr].sum / hourStats[hr].count;
      }
      return { timeSlot: slotStr, hour: hr, historicalFocus };
    });

    subjectStats.sort((a, b) => a.avgFocus - b.avgFocus);
    parsedSlots.sort((a, b) => b.historicalFocus - a.historicalFocus);

    let subIdx = 0;
    const pairedSlots = parsedSlots.map((slot) => {
        const targetSubject = subjectStats[subIdx % subjectStats.length];
        subIdx++;
        
        let reason = `Targeted Revision (Est Focus: ${targetSubject.avgFocus.toFixed(1)}/10)`;
        if (slot.historicalFocus > 7.5) {
            reason = "High Focus Slot";
        } else if (subIdx > subjectStats.length && targetSubject.avgFocus > 7) {
            reason = "Maintained Revision";
        }

        return { timeSlot: slot.timeSlot, hour: slot.hour, subject: targetSubject.name, reason, completed: false };
    });

    pairedSlots.sort((a, b) => a.hour - b.hour);

    const scheduleObj = new Schedule({
      items: pairedSlots.map(ps => ({ timeSlot: ps.timeSlot, subject: ps.subject, reason: ps.reason, completed: false }))
    });

    await scheduleObj.save();

    res.status(200).json({ success: true, scheduleId: scheduleObj._id, data: scheduleObj.items });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getLatestSchedule = async (req, res) => {
  try {
    const latest = await Schedule.findOne().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: latest });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.toggleScheduleItem = async (req, res) => {
  try {
    const { id, itemId } = req.params;
    const schedule = await Schedule.findById(id);
    if (!schedule) return res.status(404).json({ success: false, error: 'Schedule not found' });
    
    const item = schedule.items.id(itemId);
    if (!item) return res.status(404).json({ success: false, error: 'Item not found' });
    
    item.completed = !item.completed;
    await schedule.save();

    res.status(200).json({ success: true, data: schedule });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
