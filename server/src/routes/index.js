import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import subjectRoutes from './subjectRoutes.js';
import divisionRoutes from './divisionRoutes.js';
import rosterRoutes from './rosterRoutes.js';
import attendanceRoutes from './attendanceRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import historyRoutes from './historyRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import reportRoutes from './reportRoutes.js';
import teacherRoutes from './teacherRoutes.js';
import holidayRoutes from './holidayRoutes.js';
import timetableRoutes from './timetableRoutes.js';
import backupRoutes from './backupRoutes.js';

const router = Router();

router.use('/', healthRoutes);
router.use('/auth', authRoutes);
router.use('/subjects', subjectRoutes);
router.use('/divisions', divisionRoutes);
router.use('/roster', rosterRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/history', historyRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/reports', reportRoutes);
router.use('/teachers', teacherRoutes);
router.use('/holidays', holidayRoutes);
router.use('/timetable', timetableRoutes);
router.use('/backup', backupRoutes);

export default router;