const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');

const signToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const requireDb = (res) => {
    const state = mongoose.connection.readyState;
    const stateMap = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
    const stateName = stateMap[state] || 'unknown';

    if (state !== 1) {
        let message = 'Database unavailable. ';
        if (state === 2) {
            message += 'MongoDB is still connecting. Please wait a moment and try again.';
        } else if (state === 0) {
            message += 'MongoDB is not connected. Check your Atlas connection string, IP whitelist, and network.';
        } else {
            message += `Current state: ${stateName}.`;
        }
        return res.status(503).json({ message });
    }
    return true;
};

exports.register = async (req, res, next) => {
    try {
        if (!requireDb(res)) return;
        const { name, email, password } = req.body;
        if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string')
            return res.status(400).json({ message: 'Enter your name, email, and password.' });
        const cleanName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        if (cleanName.length < 2 || cleanName.length > 80) return res.status(400).json({ message: 'Name must be between 2 and 80 characters.' });
        if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return res.status(400).json({ message: 'Enter a valid email address.' });
        if (password.length < 8 || password.length > 128) return res.status(400).json({ message: 'Password must be between 8 and 128 characters.' });

        const exists = await User.findOne({ email: normalizedEmail });
        if (exists) return res.status(409).json({ message: 'Email already used' });

        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({ name: cleanName, email: normalizedEmail, password: hashed });

        res.status(201).json({
            token: signToken(user._id),
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
    try {
        if (!requireDb(res)) return;
        const { email, password } = req.body;
        if (typeof email !== 'string' || typeof password !== 'string' || email.length > 254 || password.length > 128) {
            return res.status(400).json({ message: 'Enter a valid email and password.' });
        }
        const normalizedEmail = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || password.length < 6) return res.status(400).json({ message: 'Invalid credentials' });
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ message: 'Invalid credentials' });

        res.json({
            token: signToken(user._id),
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch (err) { next(err); }
};

exports.updateProfile = async (req, res, next) => {
    try {
        const { name, email } = req.body;
        if (!name || !String(name).trim()) return res.status(400).json({ message: 'Name is required' });
        if (!email || !String(email).trim()) return res.status(400).json({ message: 'Email is required' });
        const normalizedEmail = String(email).trim().toLowerCase();
        const emailInUse = await User.findOne({ email: normalizedEmail, _id: { $ne: req.user._id } });
        if (emailInUse) return res.status(409).json({ message: 'Email is already used' });
        req.user.name = String(name).trim();
        req.user.email = normalizedEmail;
        await req.user.save();
        res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role } });
    } catch (err) { next(err); }
};

exports.changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: 'Current and new passwords are required' });
        }
        if (String(newPassword).length < 6) {
            return res.status(400).json({ message: 'New password must be at least 6 characters' });
        }
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (!await bcrypt.compare(currentPassword, user.password)) {
            return res.status(400).json({ message: 'Current password is incorrect' });
        }
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        res.json({ message: 'Password changed successfully' });
    } catch (err) { next(err); }
};
