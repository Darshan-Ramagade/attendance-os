import Teacher from '../models/Teacher.js';

export const teacherRepository = {
  create: (data) => Teacher.create(data),
  findByEmail: (email) => Teacher.findOne({ email }),
  findById: (id) => Teacher.findById(id),
  updateById: (id, update) => Teacher.findByIdAndUpdate(id, update, { new: true }),
};