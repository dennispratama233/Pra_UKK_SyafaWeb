const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/UserModel');
const { JWT_SECRET } = require('../middleware/auth');

class AuthService {
  async register({ name, email, password, phone, address }) {
    if (!name || !email || !password) {
      throw { status: 400, message: 'Nama, email, dan password wajib diisi.' };
    }

    const existingUser = userModel.findByEmail(email);
    if (existingUser) {
      throw { status: 400, message: 'Email sudah terdaftar. Silakan gunakan email lain.' };
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = userModel.create({ name, email, password: hashedPassword, phone, address });
    const token = jwt.sign({ id: newUser.id, role: newUser.role, email: newUser.email }, JWT_SECRET, { expiresIn: '7d' });

    return {
      message: 'Registrasi berhasil! Selamat datang di Syafa Salad dan Jus.',
      token,
      user: newUser
    };
  }

  async login({ email, password }) {
    if (!email || !password) {
      throw { status: 400, message: 'Email dan password wajib diisi.' };
    }

    const user = userModel.findByEmail(email);
    if (!user) {
      throw { status: 401, message: 'Email atau password salah.' };
    }

    if (user.status !== 'active') {
      throw { status: 403, message: 'Akun Anda sedang dinonaktifkan. Hubungi admin.' };
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      throw { status: 401, message: 'Email atau password salah.' };
    }

    const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    const safeUser = userModel.findSafeById(user.id);

    return {
      message: `Selamat datang kembali, ${user.name}!`,
      token,
      user: safeUser
    };
  }

  async getCurrentUser(userId) {
    const user = userModel.findSafeById(userId);
    if (!user) {
      throw { status: 404, message: 'User tidak ditemukan.' };
    }
    return { user };
  }

  async updateProfile(userId, { name, phone, address }) {
    if (!name) {
      throw { status: 400, message: 'Nama wajib diisi.' };
    }

    const updatedUser = userModel.updateProfile(userId, { name, phone, address });
    return { message: 'Profil berhasil diperbarui!', user: updatedUser };
  }

  async updatePassword(userId, { currentPassword, newPassword }) {
    if (!currentPassword || !newPassword) {
      throw { status: 400, message: 'Password saat ini dan password baru wajib diisi.' };
    }

    const user = userModel.findById(userId);
    if (!bcrypt.compareSync(currentPassword, user.password)) {
      throw { status: 400, message: 'Password saat ini salah.' };
    }

    const hashedNew = bcrypt.hashSync(newPassword, 10);
    userModel.updatePassword(userId, hashedNew);

    return { message: 'Password berhasil diubah.' };
  }
}

module.exports = new AuthService();
