const API_BASE = '/api';

async function fetchAPI(endpoint, options = {}) {
  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Terjadi kesalahan pada server.');
  }

  return data;
}

export const api = {
  // Auth
  login: (credentials) => fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => fetchAPI('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getMe: () => fetchAPI('/auth/me'),
  updateProfile: (profileData) => fetchAPI('/auth/profile', { method: 'PUT', body: JSON.stringify(profileData) }),
  updatePassword: (passData) => fetchAPI('/auth/password', { method: 'PUT', body: JSON.stringify(passData) }),

  // Products
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/products?${query}`);
  },
  getProductById: (id) => fetchAPI(`/products/${id}`),
  createProduct: (productData) => fetchAPI('/products', { method: 'POST', body: JSON.stringify(productData) }),
  updateProduct: (id, productData) => fetchAPI(`/products/${id}`, { method: 'PUT', body: JSON.stringify(productData) }),
  deleteProduct: (id) => fetchAPI(`/products/${id}`, { method: 'DELETE' }),

  // Categories
  getCategories: () => fetchAPI('/categories'),
  createCategory: (data) => fetchAPI('/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id, data) => fetchAPI(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id) => fetchAPI(`/categories/${id}`, { method: 'DELETE' }),

  // Orders
  createOrder: (orderData) => fetchAPI('/orders', { method: 'POST', body: JSON.stringify(orderData) }),
  getMyOrders: () => fetchAPI('/orders/my-orders'),
  getOrderById: (id) => fetchAPI(`/orders/${id}`),
  completeOrder: (id) => fetchAPI(`/orders/${id}/complete`, { method: 'PUT' }),
  cancelOrder: (id, reason) => fetchAPI(`/orders/${id}/cancel`, { method: 'PUT', body: JSON.stringify({ reason }) }),
  uploadPaymentProof: (id, proof_image) => fetchAPI(`/orders/${id}/payment-proof`, { method: 'POST', body: JSON.stringify({ proof_image }) }),
  getAdminOrders: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/orders?${query}`);
  },
  updateOrderStatus: (id, statusData) => fetchAPI(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify(statusData) }),
  verifyPayment: (id, action, next_status) => fetchAPI(`/orders/${id}/verify-payment`, { method: 'PUT', body: JSON.stringify({ action, next_status }) }),

  // Promotions
  getPromotions: () => fetchAPI('/promotions'),
  checkPromotion: (code, subtotal) => fetchAPI('/promotions/check', { method: 'POST', body: JSON.stringify({ code, subtotal }) }),
  createPromotion: (data) => fetchAPI('/promotions', { method: 'POST', body: JSON.stringify(data) }),
  updatePromotion: (id, data) => fetchAPI(`/promotions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePromotion: (id) => fetchAPI(`/promotions/${id}`, { method: 'DELETE' }),

  // Reviews
  getProductReviews: (productId) => fetchAPI(`/reviews/product/${productId}`),
  submitReview: (reviewData) => fetchAPI('/reviews', { method: 'POST', body: JSON.stringify(reviewData) }),
  getAllReviews: () => fetchAPI('/reviews'),
  deleteReview: (id) => fetchAPI(`/reviews/${id}`, { method: 'DELETE' }),

  // Users (Admin)
  getUsers: () => fetchAPI('/users'),
  updateUserStatus: (id, status) => fetchAPI(`/users/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  deleteUser: (id) => fetchAPI(`/users/${id}`, { method: 'DELETE' }),

  // Reports (Admin)
  getDashboardStats: () => fetchAPI('/reports/dashboard'),
  getSalesReport: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/reports/sales?${query}`);
  },
};
