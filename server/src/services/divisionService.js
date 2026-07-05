import Division from '../models/Division.js';

function assertOwnership(division, teacherId) {
  if (!division || division.teacherId.toString() !== teacherId) {
    const err = new Error('Division not found');
    err.statusCode = 404;
    throw err;
  }
}

export const divisionService = {
  create: (teacherId, data) => Division.create({ ...data, teacherId }),
  listForTeacher: (teacherId) => Division.find({ teacherId }).sort({ createdAt: -1 }),
  async update(teacherId, id, data) {
    const division = await Division.findById(id);
    assertOwnership(division, teacherId);
    return Division.findByIdAndUpdate(id, data, { new: true });
  },
  async remove(teacherId, id) {
    const division = await Division.findById(id);
    assertOwnership(division, teacherId);
    return Division.findByIdAndDelete(id);
  },
};