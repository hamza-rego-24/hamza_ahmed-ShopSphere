import axios from 'axios';

/**
 * Extracts a human-readable message from an Axios error.
 * Tries common response shapes: { msg }, { message }, { error }, or falls back to a default.
 */
export function extractErrorMessage(err) {
  if (err?.response?.data?.msg) return err.response.data.msg;
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.response?.data?.error) return err.response.data.error;
  if (err?.message) return err.message;
  return 'An unexpected error occurred. Please try again.';
}

/**
 * Extracts a success message from a 2xx response.
 * Tries common shapes: { msg }, { message }, or returns null (no toast for pure data responses).
 */
export function extractSuccessMessage(response) {
  if (response?.data?.msg) return response.data.msg;
  if (response?.data?.message) return response.data.message;
  return null;
}

const api = axios.create({
    baseURL : '/api',
    headers : {
        "Content-Type" : "application/json",
    },
    timeout : 5000
});

// Kept for programmatic imports; the actual interceptor is set up in App.jsx
// to avoid circular imports with ToastContext.

export default api
