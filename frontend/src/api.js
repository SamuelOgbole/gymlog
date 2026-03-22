import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// CREATE - Add a new activity
export const createActivity = (data) => api.post('/activities', data);

// READ - Get all activities
export const getActivities = (params) => api.get('/activities', { params });

// UPDATE - Edit an activity
export const updateActivity = (id, data) => api.put(`/activities/${id}`, data);

// DELETE - Remove an activity
export const deleteActivity = (id) => api.delete(`/activities/${id}`);