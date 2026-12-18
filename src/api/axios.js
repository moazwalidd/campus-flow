import axios from 'axios';

// One configured Axios instance used by the whole app.
// The API is json-server running on port 3001 (see "npm run server").
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  headers: { 'Content-Type': 'application/json' },
  timeout: 8000,
});

// Turn every failed request into a clear error message the UI can show.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message;
    if (error.response) {
      message =
        error.response.status === 404
          ? 'The requested item was not found.'
          : `Request failed with status ${error.response.status}.`;
    } else {
      message = 'Cannot reach the server. Make sure the API (json-server) is running.';
    }
    const friendlyError = new Error(message);
    friendlyError.status = error.response?.status;
    return Promise.reject(friendlyError);
  }
);

export default api;
