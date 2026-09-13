// Centralized API Client with JWT Header Injection

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = localStorage.getItem('cc_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  };

  const config = {
    ...options,
    headers
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error.message);
    throw error;
  }
};

// API Resource Helpers
export const authApi = {
  login: (credentials) => apiRequest('/api/auth/login', { method: 'POST', body: credentials }),
  signup: (userData) => apiRequest('/api/auth/signup', { method: 'POST', body: userData }),
  getMe: () => apiRequest('/api/auth/me'),
  updateProfile: (profileData) => apiRequest('/api/auth/profile', { method: 'PUT', body: profileData })
};

export const eventApi = {
  getAll: (params = '') => apiRequest(`/api/events${params ? `?${params}` : ''}`),
  getById: (id) => apiRequest(`/api/events/${id}`),
  getFeatured: () => apiRequest('/api/events/featured'),
  getCategories: () => apiRequest('/api/events/categories/summary'),
  getSchedule: () => apiRequest('/api/events/schedule/timeline'),
  create: (eventData) => apiRequest('/api/events', { method: 'POST', body: eventData }),
  update: (id, eventData) => apiRequest(`/api/events/${id}`, { method: 'PUT', body: eventData }),
  delete: (id) => apiRequest(`/api/events/${id}`, { method: 'DELETE' }),
  getParticipants: (id) => apiRequest(`/api/events/${id}/participants`)
};

export const registrationApi = {
  register: (eventId) => apiRequest(`/api/events/${eventId}/register`, { method: 'POST' }),
  cancel: (eventId) => apiRequest(`/api/events/${eventId}/register`, { method: 'DELETE' }),
  getMyRegistrations: () => apiRequest('/api/registrations/my-registrations'),
  toggleCheckIn: (regId) => apiRequest(`/api/registrations/${regId}/checkin`, { method: 'PATCH' })
};

export const adminApi = {
  getAnalytics: () => apiRequest('/api/admin/analytics'),
  getContactMessages: () => apiRequest('/api/contact')
};

export const contactApi = {
  submit: (formData) => apiRequest('/api/contact', { method: 'POST', body: formData })
};
