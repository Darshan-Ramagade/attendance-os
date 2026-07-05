import Subject from '../models/Subject.js';

function assertOwnership(subject, teacherId) {
  if (!subject || subject.teacherId.toString() !== teacherId) {
    const err = new Error('Subject not found');
    err.statusCode = 404;
    throw err;
  }
}

export const subjectService = {
  create: (teacherId, data) => Subject.create({ ...data, teacherId }),
  listForTeacher: (teacherId) => Subject.find({ teacherId }).sort({ createdAt: -1 }),
  async update(teacherId, id, data) {
    const subject = await Subject.findById(id);
    assertOwnership(subject, teacherId);
    return Subject.findByIdAndUpdate(id, data, { new: true });
  },
  async remove(teacherId, id) {
    const subject = await Subject.findById(id);
    assertOwnership(subject, teacherId);
    return Subject.findByIdAndDelete(id);
  },
};