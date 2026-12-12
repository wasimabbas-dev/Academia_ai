const User = require('../models/User');
const Quiz = require('../models/Quiz');

exports.getLeaderboard = async (req, res, next) => {
    try {
        if (!req.user.leaderboardOptIn || !req.user.university || !req.user.program) {
            return res.json({ available: false, message: 'Opt in and add your university and program to view your private cohort leaderboard.' });
        }
        const cohortFilter = { leaderboardOptIn: true, university: req.user.university, program: req.user.program, status: { $ne: 'suspended' } };
        const peers = await User.find(cohortFilter).select('_id name').limit(51).lean();
        if (peers.length < 3) return res.json({ available: false, message: 'The cohort leaderboard appears after at least three students opt in.' });
        const scores = await Quiz.aggregate([
            { $match: { user: { $in: peers.map((peer) => peer._id) }, status: 'completed', score: { $type: 'number' } } },
            { $group: { _id: '$user', averageScore: { $avg: '$score' }, quizzesCompleted: { $sum: 1 } } },
        ]);
        const scoreById = new Map(scores.map((item) => [String(item._id), item]));
        const ranked = peers.map((peer) => ({
            displayName: `${String(peer.name || 'Student').trim().split(/\s+/)[0]} ${(String(peer.name || '').trim().split(/\s+/).slice(-1)[0] || '').slice(0, 1)}.`,
            averageScore: Math.round(scoreById.get(String(peer._id))?.averageScore || 0),
            quizzesCompleted: scoreById.get(String(peer._id))?.quizzesCompleted || 0,
        })).filter((peer) => peer.quizzesCompleted > 0)
            .sort((a, b) => b.averageScore - a.averageScore || b.quizzesCompleted - a.quizzesCompleted)
            .map((peer, index) => ({ ...peer, rank: index + 1 }));
        if (ranked.length < 3) return res.json({ available: false, message: 'The cohort leaderboard appears after at least three opted-in students complete a quiz.' });
        res.json({ available: true, cohort: `${req.user.program} · ${req.user.university}`, students: ranked });
    } catch (err) { next(err); }
};
