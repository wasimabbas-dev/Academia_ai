const Course = require('../models/Course');
const Task = require('../models/Task');
const Quiz = require('../models/Quiz');
const Syllabus = require('../models/Syllabus');
const RevisionRecord = require('../models/RevisionRecord');
const StudyPlan = require('../models/StudyPlan');

exports.getProgress = async (req, res, next) => {
    try {
        const period = req.query.period || 'week';
        const days = { week: 7, month: 30, term: 90 }[period];
        if (!days) return res.status(400).json({ message: 'Period must be week, month, or term.' });
        const userId = req.user._id;
        const since = new Date(Date.now() - days * 86400000);
        const [courses, tasks, quizzes, syllabi, revisions, plans] = await Promise.all([
            Course.find({ user: userId }).select('title code').sort({ title: 1 }).lean(),
            Task.find({ user: userId }).select('course status dueDate').lean(),
            Quiz.find({ user: userId, status: 'completed', updatedAt: { $gte: since } }).select('course score attempts title updatedAt').sort({ updatedAt: -1 }).lean(),
            Syllabus.find({ user: userId }).lean(),
            RevisionRecord.find({ user: userId }).populate('course', 'title code').sort({ confidence: 1 }).lean(),
            StudyPlan.find({ user: userId, status: 'active' }).lean(),
        ]);
        const syllabusByCourse = new Map(syllabi.map((item) => [String(item.course), item.topics || []]));
        const quizByCourse = new Map();
        for (const quiz of quizzes) {
            const key = String(quiz.course);
            if (!quizByCourse.has(key)) quizByCourse.set(key, []);
            quizByCourse.get(key).push(quiz);
        }
        const coursesReport = courses.map((course) => {
            const courseTasks = tasks.filter((task) => String(task.course) === String(course._id));
            const topics = syllabusByCourse.get(String(course._id)) || [];
            const courseQuizzes = quizByCourse.get(String(course._id)) || [];
            const scores = courseQuizzes.map((quiz) => Number(quiz.score || 0));
            const completedTopics = topics.filter((topic) => topic.isCompleted).length;
            return {
                _id: course._id, title: course.title, code: course.code,
                taskCount: courseTasks.length,
                completedTasks: courseTasks.filter((task) => task.status === 'completed').length,
                topicCount: topics.length,
                completedTopics,
                syllabusProgress: topics.length ? Math.round(completedTopics * 100 / topics.length) : 0,
                quizCount: courseQuizzes.length,
                averageScore: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null,
            };
        });

        const activity = new Map();
        let studyMinutes = 0;
        for (const plan of plans) for (const session of plan.sessions || []) {
            const completedAt = session.updatedAt;
            if (session.status !== 'completed' || new Date(completedAt) < since) continue;
            const date = new Date(completedAt).toISOString().slice(0, 10);
            const minutes = session.durationMinutes || 0;
            activity.set(date, (activity.get(date) || 0) + minutes);
            studyMinutes += minutes;
        }
        const weeklyActivity = Array.from({ length: Math.min(days, 14) }, (_, index) => {
            const date = new Date(); date.setUTCHours(0, 0, 0, 0); date.setUTCDate(date.getUTCDate() - (Math.min(days, 14) - index - 1));
            const key = date.toISOString().slice(0, 10);
            return { date: key, minutes: activity.get(key) || 0 };
        });
        const completedTasks = tasks.filter((task) => task.status === 'completed').length;
        const scoreList = quizzes.map((quiz) => quiz.score || 0);
        const allTopics = syllabi.flatMap((item) => item.topics || []);
        const weakTopics = revisions.filter((record) => record.quizAttempts > 0 && record.confidence < 65).slice(0, 12).map((record) => ({
            course: record.course?.title || 'Course', topic: record.topic, confidence: record.confidence,
            lastQuizScore: record.lastQuizScore, nextReviewAt: record.nextReviewAt,
        }));
        res.json({
            period,
            overview: {
                courseCount: courses.length, taskCount: tasks.length, completedTasks,
                taskCompletion: tasks.length ? Math.round(completedTasks * 100 / tasks.length) : 0,
                quizCount: quizzes.length,
                averageScore: scoreList.length ? Math.round(scoreList.reduce((sum, score) => sum + score, 0) / scoreList.length) : null,
                syllabusProgress: allTopics.length ? Math.round(allTopics.filter((topic) => topic.isCompleted).length * 100 / allTopics.length) : 0,
                revisionsCompleted: revisions.reduce((sum, record) => sum + record.reviewCount, 0),
                studyMinutes,
            },
            courses: coursesReport,
            weakTopics,
            weeklyActivity,
            recentQuizzes: quizzes.slice(0, 6).map(({ _id, title, score, updatedAt, course }) => ({ _id, title, score, updatedAt, course })),
        });
    } catch (err) { next(err); }
};
