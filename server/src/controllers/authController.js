import { authService } from '../services/authService.js';
import { env } from '../config/env.js';

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.nodeEnv === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/api/auth',
};

export const authController = {
  async signup(req, res, next) {
    try {
      const teacher = await authService.signup(req.body);
      res.status(201).json({ success: true, data: teacher });
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const { teacher, accessToken, refreshToken } = await authService.login(req.body);
      res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
      res.json({ success: true, data: { teacher, accessToken } });
    } catch (err) {
      next(err);
    }
  },

  async refresh(req, res, next) {
    try {
      const token = req.cookies.refreshToken;
      if (!token) return res.status(401).json({ success: false, message: 'No session found' });
      const { accessToken, teacher } = await authService.refresh(token);
      res.json({ success: true, data: { teacher, accessToken } });
    } catch (err) {
      next(err);
    }
  },

  async logout(req, res, next) {
    try {
      if (req.teacherId) await authService.logout(req.teacherId);
      res.clearCookie('refreshToken', { path: '/api/auth' });
      res.json({ success: true, message: 'Logged out' });
    } catch (err) {
      next(err);
    }
  },

  async forgotPassword(req, res, next) {
    try {
      await authService.forgotPassword(req.body.email);
      // Always respond success regardless of whether the email exists — prevents user enumeration
      res.json({ success: true, message: 'If that email exists, a reset link has been sent' });
    } catch (err) {
      next(err);
    }
  },
  
  async resetPassword(req, res, next) {
    try {
      await authService.resetPassword(req.body.token, req.body.newPassword);
      res.json({ success: true, message: 'Password has been reset. Please log in again.' });
    } catch (err) {
      next(err);
    }
  },
};