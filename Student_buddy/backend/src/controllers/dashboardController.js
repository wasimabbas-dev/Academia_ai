const Course = require('../models/Course');
const Task = require('../models/Task'); // Agar aapke paas task.js hai to '../models/task' karein
const Quiz = require('../models/Quiz');
const Material = require('../models/Material');
const Timetable = require('../models/Timetable');

exports.getDashboardStats = async (req, res) => {
    try {
        // req.user._id use kiya hai kyunke protect middleware token se user nikalta hai
        const userId = req.user._id;

        // Parallel me saara count nikalna fast hota hai
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);
        const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];
        const [totalCourses, totalTasks, pendingTasks, totalQuizzes, completedQuizzes, courses, scoreData, totalMaterials, upcomingTasks, todaysSchedule] = await Promise.all([
            Course.countDocuments({ user: userId }),
            Task.countDocuments({ user: userId }),
            Task.countDocuments({ user: userId, status: 'pending' }),
            Quiz.countDocuments({ user: userId }),
            Quiz.countDocuments({ user: userId, status: 'completed' }),
            Course.find({ user: userId })
                .select('title code instructor materials materialCount')
                .sort({ createdAt: -1 }),
            Quiz.aggregate([
                { $match: { user: userId, status: 'completed', score: { $type: 'number' } } },
                { $group: { _id: null, averageScore: { $avg: '$score' } } },
            ]),
            Material.countDocuments({ user: userId }),
            Task.find({ user: userId, status: 'pending', dueDate: { $gte: today, $lte: nextWeek } })
                .populate('course', 'title code').sort({ dueDate: 1 }).limit(5).lean(),
            Timetable.find({ user: userId, day: dayName }).populate('course', 'title code')
                .sort({ startTime: 1 }).lean(),
        ]);
        const averageScore = completedQuizzes
            ? Math.round(scoreData[0]?.averageScore || 0)
            : 0;

        const courseIds = courses.map((course) => course._id);
        const materialCounts = await Material.aggregate([
            { $match: { user: userId, course: { $in: courseIds } } },
            { $group: { _id: '$course', count: { $sum: 1 } } },
        ]);
        const countsByCourse = new Map(materialCounts.map((item) => [String(item._id), item.count]));
        const courseRows = courses.map((course) => ({
            _id: course._id,
            title: course.title,
            code: course.code,
            instructor: course.instructor,
            materialCount: countsByCourse.get(String(course._id)) || course.materialCount || 0,
        }));

        res.json({
            totalCourses,
            totalTasks,
            pendingTasks,
            totalQuizzes,
            completedQuizzes,
            averageScore,
            totalMaterials,
            upcomingTasks,
            todaysSchedule,
            courses: courseRows,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
