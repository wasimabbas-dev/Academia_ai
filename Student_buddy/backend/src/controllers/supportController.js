const mongoose = require('mongoose');
const SupportIssue = require('../models/SupportIssue');

exports.createIssue = async (req, res, next) => {
    try {
        const { category = 'other', subject, message } = req.body;
        const categories = ['bug', 'account', 'ai-answer', 'suggestion', 'other'];
        if (!categories.includes(category) || typeof subject !== 'string' || !subject.trim() || subject.trim().length > 120 || typeof message !== 'string' || message.trim().length < 10 || message.trim().length > 3000) {
            return res.status(400).json({ message: 'Choose a category, enter a short subject, and include at least 10 characters of detail.' });
        }
        const issue = await SupportIssue.create({ user: req.user._id, category, subject: subject.trim(), message: message.trim() });
        res.status(201).json({ issue, message: 'Your report was sent to the support queue.' });
    } catch (err) { next(err); }
};

exports.listMyIssues = async (req, res, next) => {
    try {
        const issues = await SupportIssue.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50).lean();
        res.json(issues);
    } catch (err) { next(err); }
};

exports.listAdminIssues = async (req, res, next) => {
    try {
        const status = req.query.status || 'open';
        if (!['open', 'in-progress', 'resolved', 'all'].includes(status)) return res.status(400).json({ message: 'Choose a valid issue status.' });
        const issues = await SupportIssue.find(status === 'all' ? {} : { status })
            .populate('user', 'name email').sort({ createdAt: -1 }).limit(100).lean();
        res.json(issues);
    } catch (err) { next(err); }
};

exports.updateIssue = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid issue ID.' });
        const { status, resolution = '' } = req.body;
        if (!['open', 'in-progress', 'resolved'].includes(status) || typeof resolution !== 'string' || resolution.length > 1000) return res.status(400).json({ message: 'Enter a valid status and resolution.' });
        const issue = await SupportIssue.findByIdAndUpdate(req.params.id, { $set: { status, resolution: resolution.trim() } }, { new: true, runValidators: true }).populate('user', 'name email');
        if (!issue) return res.status(404).json({ message: 'Support report not found.' });
        res.json(issue);
    } catch (err) { next(err); }
};
