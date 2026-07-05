import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { teacherRepository } from '../repositories/teacherRepository.js';
import { env } from '../config/env.js';

const SALT_ROUNDS = 12;

function signAccessToken(teacherId) {
  return jwt.sign({ sub: teacherId }, env.jwt.accessSecret, { expiresIn: env.jwt.accessExpiry });
}

function signRefreshToken(teacherId) {
  return jwt.sign({ sub: teacherId }, env.jwt.refreshSecret, { expiresIn: env.jwt.refreshExpiry });
}

async function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export const authService = {
  async signup({ name, email, password, department, college }) {
    const existing = await teacherRepository.findByEmail(email);
    if (existing) {
      const err = new Error('An account with this email already exists');
      err.statusCode = 409;
      throw err;
    }
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const teacher = await teacherRepository.create({ name, email, passwordHash, department, college });
    return teacher;
  },

  async login({ email, password }) {
    const teacher = await teacherRepository.findByEmail(email);
    if (!teacher) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      throw err;
    }
    const valid = await bcrypt.compare(password, teacher.passwordHash);
    if (!valid) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      throw err;
    }
    const accessToken = signAccessToken(teacher._id.toString());
    const refreshToken = signRefreshToken(teacher._id.toString());
    teacher.refreshTokenHash = await hashToken(refreshToken);
    await teacher.save();
    return { teacher, accessToken, refreshToken };
  },

  async refresh(refreshToken) {
    let payload;
    try {
      payload = jwt.verify(refreshToken, env.jwt.refreshSecret);
    } catch {
      const err = new Error('Invalid or expired session');
      err.statusCode = 401;
      throw err;
    }
    const teacher = await teacherRepository.findById(payload.sub);
    const incomingHash = await hashToken(refreshToken);
    if (!teacher || teacher.refreshTokenHash !== incomingHash) {
      const err = new Error('Invalid or expired session');
      err.statusCode = 401;
      throw err;
    }
    const accessToken = signAccessToken(teacher._id.toString());
    return { accessToken, teacher };
  },

  async logout(teacherId) {
    await teacherRepository.updateById(teacherId, { refreshTokenHash: null });
  },

  async forgotPassword(email) {
    const teacher = await teacherRepository.findByEmail(email);
    // Always respond success, whether or not the email exists — prevents user enumeration
    if (!teacher) return;
  
    const rawToken = crypto.randomBytes(32).toString('hex');
    teacher.resetPasswordTokenHash = await hashToken(rawToken);
    teacher.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 min
    await teacher.save();
  
    const resetLink = `${env.clientOrigin}/reset-password?token=${rawToken}`;
    // TODO Phase 12: replace with real email provider (Resend/SendGrid)
    console.log(`[DEV] Password reset link for ${email}: ${resetLink}`);
  },
  
  async resetPassword(token, newPassword) {
    const tokenHash = await hashToken(token);
    const teacher = await Teacher.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    });
    if (!teacher) {
      const err = new Error('Reset link is invalid or has expired');
      err.statusCode = 400;
      throw err;
    }
    teacher.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    teacher.resetPasswordTokenHash = null;
    teacher.resetPasswordExpires = null;
    teacher.refreshTokenHash = null; // force re-login everywhere, good security hygiene after a reset
    await teacher.save();
  },
};