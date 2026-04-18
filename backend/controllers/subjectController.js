const Subject = require('../models/Subject');

exports.getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({ userId: req.query.userId || 'user_1' }).sort({ name: 1 });
    res.status(200).json({ success: true, data: subjects });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.addSubject = async (req, res) => {
  try {
    const { name, userId } = req.body;
    
    // Check if it already exists
    let subject = await Subject.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    
    if (subject) {
      return res.status(200).json({ success: true, data: subject, message: 'Subject already exists' });
    }

    subject = new Subject({
      name,
      userId: userId || 'user_1'
    });

    await subject.save();
    res.status(201).json({ success: true, data: subject });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteSubject = async (req, res) => {
  try {
    await Subject.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Subject removed' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
