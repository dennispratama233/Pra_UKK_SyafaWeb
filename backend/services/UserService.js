const userModel = require('../models/UserModel');

class UserService {
  async getAllUsers() {
    const users = userModel.findAllWithOrderCount();
    return { users };
  }

  async updateUserStatus(id, status) {
    if (!['active', 'inactive'].includes(status)) {
      throw { status: 400, message: 'Status tidak valid.' };
    }
    userModel.updateStatus(id, status);
    return { message: `Status pengguna berhasil diubah menjadi ${status}.` };
  }

  async deleteUser(id) {
    const user = userModel.findById(id);
    if (user && user.role === 'admin') {
      throw { status: 400, message: 'Akun admin utama tidak dapat dihapus.' };
    }
    userModel.deleteById(id);
    return { message: 'Pengguna berhasil dihapus.' };
  }
}

module.exports = new UserService();
