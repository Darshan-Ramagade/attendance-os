import TimetableEntry from '../models/TimetableEntry.js';

export const timetableService = {
  create: (teacherId, data) => TimetableEntry.create({ ...data, teacherId }),
  listForTeacher: (teacherId) => TimetableEntry.find({ teacherId }).populate('subjectId divisionId'),
  async remove(teacherId, id) {
    const entry = await TimetableEntry.findById(id);
    if (!entry || entry.teacherId.toString() !== teacherId) {
      const err = new Error('Timetable entry not found');
      err.statusCode = 404;
      throw err;
    }
    return TimetableEntry.findByIdAndDelete(id);
  },
};