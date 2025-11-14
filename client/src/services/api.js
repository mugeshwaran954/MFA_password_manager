import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authAPI = {
  register: async (email, username, password) => {
    const response = await api.post('/auth/register', {
      email,
      username,
      password,
    });
    return response.data;
  },

  generateMasterKey: async (email) => {
    const response = await api.post('/auth/generate-master-key', {
      email,
    });
    return response.data;
  },

  verifyMasterKey: async (email, masterUsername, masterPassword) => {
    const response = await api.post('/auth/verify-master-key', {
      email,
      masterUsername,
      masterPassword,
    });
    return response.data;
  },

  verifyCredentials: async (username, password) => {
    const response = await api.post('/auth/verify-credentials', {
      username,
      password,
    });
    return response.data;
  },

  savePin: async (userId, pin) => {
    const response = await api.post('/auth/save-pin', {
      userId,
      pin,
    });
    return response.data;
  },

  verifyPin: async (username, pin) => {
    const response = await api.post('/auth/verify-pin', {
      username,
      pin,
    });
    return response.data;
  },
};

export const passwordAPI = {
  getPasswords: async (userId) => {
    const response = await api.get(`/passwords/${userId}`);
    return response.data;
  },

  addPassword: async (userId, title, username, password, comment) => {
    const response = await api.post('/passwords/add', {
      userId,
      title,
      username,
      password,
      comment,
    });
    return response.data;
  },

  getPasswordDetails: async (passwordId, sendEmail = false, userEmail = null) => {
    const params = new URLSearchParams();
    if (sendEmail) params.append('sendEmail', 'true');
    if (userEmail) params.append('userEmail', userEmail);
    const queryString = params.toString();
    const url = `/passwords/details/${passwordId}${queryString ? '?' + queryString : ''}`;
    const response = await api.get(url);
    return response.data;
  },
};

export const totpAPI = {
  generateQR: async (userId, email) => {
    const response = await api.post('/totp/generate', {
      userId,
      email,
    });
    return response.data;
  },

  verifyTOTP: async (userId, token) => {
    const response = await api.post('/totp/verify', {
      userId,
      token,
    });
    return response.data;
  },
};

export default api;



