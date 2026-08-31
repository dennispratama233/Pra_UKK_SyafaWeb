const userService = require('../services/UserService');

class UserController {
  async index(req, res) {
    try {
      const result = await userService.getAllUsers();
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ message: 'Gagal memuat daftar pengguna.' });
    }
  }

  async updateStatus(req, res) {
    try {
      const result = await userService.updateUserStatus(req.params.id, req.body.status);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal mengubah status pengguna.' });
    }
  }

  async destroy(req, res) {
    try {
      const result = await userService.deleteUser(req.params.id);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal menghapus pengguna.' });
    }
  }
}

module.exports = new UserController();
