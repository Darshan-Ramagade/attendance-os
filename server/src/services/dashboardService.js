import AttendanceSession from '../models/AttendanceSession.js';
import AttendanceRecord from '../models/AttendanceRecord.js';
import Subject from '../models/Subject.js';
import Division from '../models/Division.js';

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}
function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export const dashboardService = {
  async getSummary(teacherId) {
    const today = new Date();
    const todayStart = startOfDay(today);
    const todayEnd = endOfDay(today);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const [subjectCount, divisionCount, todaysSessions] = await Promise.all([
      Subject.countDocuments({ teacherId }),
      Division.countDocuments({ teacherId }),
      AttendanceSession.find({ teacherId, date: { $gte: todayStart, $lte: todayEnd }, cancelled: false })
        .populate('subjectId divisionId'),
    ]);

    const todaySessionIds = todaysSessions.map((s) => s._id);
    const todaysRecords = await AttendanceRecord.find({
      sessionId: { $in: todaySessionIds },
      deleted: false,
    });

    const statusCounts = todaysRecords.reduce((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    }, {});

    const weekTrend = await buildWeekTrend(teacherId, weekAgo, todayEnd);

    return {
      subjectCount,
      divisionCount,
      todaysSessions: todaysSessions.map((s) => ({
        id: s._id,
        subject: s.subjectId?.name || 'Unknown',
        division: s.divisionId?.name || 'Unknown',
        finalized: s.finalized,
      })),
      todaysStatusCounts: statusCounts,
      weekTrend,
    };
  },
};

async function buildWeekTrend(teacherId, from, to) {
  const sessions = await AttendanceSession.find({ teacherId, date: { $gte: from, $lte: to }, cancelled: false });
  const sessionIds = sessions.map((s) => s._id);
  const records = await AttendanceRecord.find({ sessionId: { $in: sessionIds }, deleted: false }).populate('sessionId');

  const byDay = {};
  for (const r of records) {
    if (!r.sessionId) continue;
    const day = r.sessionId.date.toISOString().slice(0, 10);
    byDay[day] = byDay[day] || { present: 0, total: 0 };
    byDay[day].total += 1;
    if (r.status === 'present') byDay[day].present += 1;
  }

  return Object.entries(byDay)
    .map(([date, { present, total }]) => ({
      date,
      percentage: total ? Math.round((present / total) * 100) : 0,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}