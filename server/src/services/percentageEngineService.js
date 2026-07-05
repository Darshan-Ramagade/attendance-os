import mongoose from 'mongoose';
import AttendanceRecord from '../models/AttendanceRecord.js';
import Subject from '../models/Subject.js';
import Student from '../models/Student.js';

const PRESENT_LIKE = ['present', 'late'];

function toObjectId(id) {
  return new mongoose.Types.ObjectId(id);
}

function buildMatch(teacherId, filters) {
  const match = { teacherId: toObjectId(teacherId), deleted: false };
  if (filters.divisionId) match.divisionId = toObjectId(filters.divisionId);
  if (filters.subjectId) match.subjectId = toObjectId(filters.subjectId);
  if (filters.studentId) match.studentId = toObjectId(filters.studentId);
  if (filters.from || filters.to) {
    match.date = {};
    if (filters.from) match.date.$gte = new Date(filters.from);
    if (filters.to) match.date.$lte = new Date(filters.to);
  }
  return match;
}

async function percentageByGroup(teacherId, filters, groupField) {
  const pipeline = [
    { $match: buildMatch(teacherId, filters) },
    {
      $group: {
        _id: groupField ? `$${groupField}` : null,
        total: { $sum: 1 },
        present: { $sum: { $cond: [{ $in: ['$status', PRESENT_LIKE] }, 1, 0] } },
      },
    },
    {
      $project: {
        _id: 1,
        total: 1,
        present: 1,
        percentage: {
          $cond: [
            { $eq: ['$total', 0] },
            0,
            { $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 1] },
          ],
        },
      },
    },
  ];
  return AttendanceRecord.aggregate(pipeline);
}

async function attachStudentNames(results) {
  const ids = results.map((r) => r._id).filter(Boolean);
  const students = await Student.find({ _id: { $in: ids } }).select('name rollNumber');
  const map = new Map(students.map((s) => [s._id.toString(), s]));
  return results.map((r) => ({
    ...r,
    name: map.get(r._id?.toString())?.name || 'Unknown',
    rollNumber: map.get(r._id?.toString())?.rollNumber || '',
  }));
}

async function attachSubjectNames(results) {
  const ids = results.map((r) => r._id).filter(Boolean);
  const subjects = await Subject.find({ _id: { $in: ids } }).select('name');
  const map = new Map(subjects.map((s) => [s._id.toString(), s.name]));
  return results.map((r) => ({ ...r, name: map.get(r._id?.toString()) || 'Unknown' }));
}

export const percentageEngineService = {
  async overall(teacherId, filters) {
    const [result] = await percentageByGroup(teacherId, filters, null);
    return result || { total: 0, present: 0, percentage: 0 };
  },

  async subjectWise(teacherId, filters) {
    const results = await percentageByGroup(teacherId, filters, 'subjectId');
    return attachSubjectNames(results);
  },

  async studentWise(teacherId, filters) {
    const results = await percentageByGroup(teacherId, filters, 'studentId');
    return attachStudentNames(results);
  },

  async classAverage(teacherId, filters) {
    const perStudent = await percentageByGroup(teacherId, filters, 'studentId');
    if (perStudent.length === 0) return 0;
    const avg = perStudent.reduce((sum, s) => sum + s.percentage, 0) / perStudent.length;
    return Math.round(avg * 10) / 10;
  },

  async defaulters(teacherId, filters, threshold = 75) {
    const perStudent = await this.studentWise(teacherId, filters);
    return perStudent.filter((s) => s.percentage < threshold).sort((a, b) => a.percentage - b.percentage);
  },

  async rankings(teacherId, filters) {
    const perStudent = await this.studentWise(teacherId, filters);
    const sorted = [...perStudent].sort((a, b) => b.percentage - a.percentage);
    return { top: sorted.slice(0, 5), lowest: sorted.slice(-5).reverse() };
  },

  async monthlyTrend(teacherId, filters) {
    const pipeline = [
      { $match: buildMatch(teacherId, filters) },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $in: ['$status', PRESENT_LIKE] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          month: '$_id',
          _id: 0,
          percentage: {
            $cond: [
              { $eq: ['$total', 0] },
              0,
              { $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 1] },
            ],
          },
        },
      },
    ];
    return AttendanceRecord.aggregate(pipeline);
  },
};