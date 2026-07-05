import Subject from '../models/Subject.js';
import Division from '../models/Division.js';
import Student from '../models/Student.js';

export const searchService = {
  async search(teacherId, query) {
    if (!query || query.length < 2) return { subjects: [], divisions: [], students: [] };

    const regex = { $regex: query, $options: 'i' };
    const divisionIds = await Division.find({ teacherId }).distinct('_id');

    const [subjects, divisions, students] = await Promise.all([
      Subject.find({ teacherId, name: regex }).limit(5),
      Division.find({ teacherId, name: regex }).limit(5),
      Student.find({ divisionId: { $in: divisionIds }, $or: [{ name: regex }, { prn: regex }] }).limit(5),
    ]);

    return { subjects, divisions, students };
  },
};