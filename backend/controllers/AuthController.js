const authService = require('../services/AuthService');

class AuthController {
  async register(req, res) {
    try {
      const result = await authService.register(req.body);
      return res.status(201).json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      console.error('Error in AuthController.register:', err);
      return res.status(500).json({ message: 'Gagal melakukan registrasi.' });
    }
  }

  async login(req, res) {
    try {
      const result = await authService.login(req.body);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      console.error('Error in AuthController.login:', err);
      return res.status(500).json({ message: 'Gagal melakukan login.' });
    }
  }

  async me(req, res) {
    try {
      const result = await authService.getCurrentUser(req.user.id);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal mengambil data user.' });
    }
  }

  async updateProfile(req, res) {
    try {
      const result = await authService.updateProfile(req.user.id, req.body);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal memperbarui profil.' });
    }
  }

  async updatePassword(req, res) {
    try {
      const result = await authService.updatePassword(req.user.id, req.body);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ message: err.message });
      }
      return res.status(500).json({ message: 'Gagal mengubah password.' });
    }
  }
}

module.exports = new AuthController();
