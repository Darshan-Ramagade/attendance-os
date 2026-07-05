import Subject from '../models/Subject.js';

export const subjectRepository = {
  create: (data) => Subject.create(data),
  findAllByTeacher: (teacherId) => Subject.find({ teacherId }).sort({ createdAt: -1 }),
  findById: (id) => Subject.findById(id),
  updateById: (id, update) => Subject.findByIdAndUpdate(id, update, { new: true }),
  deleteById: (id) => Subject.findByIdAndDelete(id),
};