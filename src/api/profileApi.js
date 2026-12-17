import api from './axios';

// GET the user profile
export const getProfile = () => api.get('/profile').then((res) => res.data);

// PUT the updated profile
export const updateProfile = (profile) => api.put('/profile', profile).then((res) => res.data);
