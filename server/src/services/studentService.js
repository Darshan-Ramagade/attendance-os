import Student from '../models/Student.js';
import Division from '../models/Division.js';

export const studentService = {
  async bulkImport(teacherId, divisionId, students) {
    const division = await Division.findById(divisionId);
    if (!division || division.teacherId.toString() !== teacherId) {
      const err = new Error('Division not found');
      err.statusCode = 404;
      throw err;
    }

    const ops = students.map((s) => ({
      updateOne: {
        filter: { divisionId, prn: s.prn },
        update: { $set: { divisionId, prn: s.prn, rollNumber: s.rollNumber, name: s.name, active: true } },
        upsert: true,
      },
    }));
    await Student.bulkWrite(ops);
    return { imported: students.length };
  },

  async listForDivision(teacherId, divisionId) {
    const division = await Division.findById(divisionId);
    if (!division || division.teacherId.toString() !== teacherId) {
      const err = new Error('Division not found');
      err.statusCode = 404;
      throw err;
    }
    return Student.find({ divisionId, active: true }).sort({ rollNumber: 1 });
  },
};