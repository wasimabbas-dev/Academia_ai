const Course = require('../models/Course');
const Task = require('../models/Task'); // Agar aapke paas task.js hai to '../models/task' karein
const Quiz = require('../models/Quiz');
const Material = require('../models/Material');

exports.getDashboardStats = async (req, res) => {
    try {
        // req.user._id use kiya hai kyunke protect middleware token se user nikalta hai
        const userId = req.user._id;

        // Parallel me saara count nikalna fast hota hai
        const [totalCourses, totalTasks, totalQuizzes, completedQuizzes, courses, scoreData, totalMaterials] = await Promise.all([
            Course.countDocuments({ user: userId }),
            Task.countDocuments({ user: userId }),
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
            totalQuizzes,
            completedQuizzes,
            averageScore,
            totalMaterials,
            courses: courseRows,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};