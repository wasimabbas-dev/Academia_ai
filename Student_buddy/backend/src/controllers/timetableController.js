const Timetable = require('../models/Timetable');
const Course = require('../models/Course');
const mongoose = require('mongoose');
const VALID_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const isTime = (value) => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

// Simple time-string overlap check ("09:00" < "10:30")
const timesOverlap = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd;

exports.createEntry = async (req, res, next) => {
    try {
        const { course, day, startTime, endTime, room } = req.body;

        if (typeof course !== 'string' || !mongoose.Types.ObjectId.isValid(course) || !day || !startTime || !endTime) {
            return res.status(400).json({ message: 'course, day, startTime and endTime are required' });
        }
        if (!VALID_DAYS.includes(day)) return res.status(400).json({ message: 'Choose a valid day of the week.' });
        if (!isTime(startTime) || !isTime(endTime)) {
            return res.status(400).json({ message: 'Start and end times must use HH:mm format' });
        }
        if (room !== undefined && (typeof room !== 'string' || room.length > 100)) return res.status(400).json({ message: 'Room must be 100 characters or fewer.' });
        if (startTime >= endTime) {
            return res.status(400).json({ message: 'End time must be after start time' });
        }

        const ownsCourse = await Course.findOne({ _id: course, user: req.user._id });
        if (!ownsCourse) return res.status(404).json({ message: 'Course not found' });

        const sameDay = await Timetable.find({ user: req.user._id, day });
        const clash = sameDay.find((e) => timesOverlap(startTime, endTime, e.startTime, e.endTime));
        if (clash) {
            return res.status(409).json({
                message: `Time clash with existing class on ${day} (${clash.startTime}–${clash.endTime})`,
            });
        }

        const entry = await Timetable.create({
            user: req.user._id, course, day, startTime, endTime, room,
        });
        res.status(201).json(entry);
    } catch (err) { next(err); }
};

exports.getEntries = async (req, res, next) => {
    try {
        const entries = await Timetable.find({ user: req.user._id })
            .populate('course', 'title code')
            .sort({ day: 1, startTime: 1 });
        res.json(entries);
    } catch (err) { next(err); }
};

exports.updateEntry = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid timetable ID.' });
        const allowed = ['day', 'startTime', 'endTime', 'room'];
        const patch = {};
        for (const key of allowed) if (req.body[key] !== undefined) patch[key] = req.body[key];

        if (patch.startTime && patch.endTime && patch.startTime >= patch.endTime) {
            return res.status(400).json({ message: 'End time must be after start time' });
        }

        const existing = await Timetable.findOne({ _id: req.params.id, user: req.user._id });
        if (!existing) return res.status(404).json({ message: 'Entry not found' });
        const day = patch.day || existing.day;
        const startTime = patch.startTime || existing.startTime;
        const endTime = patch.endTime || existing.endTime;
        if (!VALID_DAYS.includes(day)) return res.status(400).json({ message: 'Choose a valid day of the week.' });
        if (!isTime(startTime) || !isTime(endTime)) return res.status(400).json({ message: 'Start and end times must use HH:mm format.' });
        if (patch.room !== undefined && (typeof patch.room !== 'string' || patch.room.length > 100)) return res.status(400).json({ message: 'Room must be 100 characters or fewer.' });
        if (startTime >= endTime) {
            return res.status(400).json({ message: 'End time must be after start time' });
        }
        const sameDay = await Timetable.find({ user: req.user._id, day, _id: { $ne: existing._id } });
        const clash = sameDay.find((e) => timesOverlap(startTime, endTime, e.startTime, e.endTime));
        if (clash) {
            return res.status(409).json({ message: `Time clash with existing class on ${day} (${clash.startTime}–${clash.endTime})` });
        }
        Object.assign(existing, patch);
        await existing.save();
        await existing.populate('course', 'title code');
        res.json(existing);
    } catch (err) { next(err); }
};

exports.deleteEntry = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid timetable ID.' });
        const entry = await Timetable.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!entry) return res.status(404).json({ message: 'Entry not found' });
        res.json({ message: 'Deleted' });
    } catch (err) { next(err); }
};
