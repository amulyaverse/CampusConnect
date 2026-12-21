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

export const announcementApi = {
  getAll: (params = '') => apiRequest(`/api/announcements${params ? `?${params}` : ''}`),
  getById: (id) => apiRequest(`/api/announcements/${id}`),
  create: (data) => apiRequest('/api/announcements', { method: 'POST', body: data }),
  update: (id, data) => apiRequest(`/api/announcements/${id}`, { method: 'PUT', body: data }),
  delete: (id) => apiRequest(`/api/announcements/${id}`, { method: 'DELETE' })
};

export const uploadApi = {
  getConfig: () => apiRequest('/api/uploads/config'),
  requestPresignedUrl: (payload) =>
    apiRequest('/api/uploads/presigned-url', { method: 'POST', body: payload }),
  confirmUpload: (payload) =>
    apiRequest('/api/uploads/confirm', { method: 'POST', body: payload }),
  getDownloadUrl: (fileId, download = false) =>
    apiRequest(`/api/uploads/${fileId}/download${download ? '?download=true' : ''}`),
  list: (params = '') => apiRequest(`/api/uploads${params ? `?${params}` : ''}`),
  delete: (fileId) => apiRequest(`/api/uploads/${fileId}`, { method: 'DELETE' }),

  // Direct browser-to-S3 PUT upload using presigned URL with live progress reporting
  putFileToS3: (uploadUrl, file, headers = {}, onProgress = null) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', uploadUrl, true);

      Object.entries(headers).forEach(([key, value]) => {
        if (value) xhr.setRequestHeader(key, value);
      });

      if (xhr.upload && typeof onProgress === 'function') {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            onProgress(percent);
          }
        });
      }

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({ status: xhr.status, eTag: xhr.getResponseHeader('ETag') || '' });
        } else if (xhr.status === 403) {
          reject(new Error('Upload URL expired or access denied by Amazon S3. Please retry the upload.'));
        } else {
          reject(new Error(`Direct S3 upload failed with HTTP ${xhr.status}.`));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Network or CORS error while uploading to Amazon S3. Check bucket CORS configuration.'));
      });

      xhr.addEventListener('abort', () => {
        reject(new Error('Upload was cancelled.'));
      });

      xhr.send(file);
    })
};
