import axios from 'axios';

const DEFAULT_API_URL = "https://inventario-hospitalario.onrender.com/insumos";
  process.env.NODE_ENV === 'production'
    ? 'https://inventario-hospitalario.onrender.com'
    : 'http://localhost:5001';

const baseURL = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL).replace(/\/+$/, '');

const headers = {};
if (process.env.NEXT_PUBLIC_API_KEY) {
  headers['x-api-key'] = process.env.NEXT_PUBLIC_API_KEY;
}

const api = axios.create({
  baseURL,
  timeout: 20000,
  headers,
});

export const getApiErrorMessage = (error, fallback) => {
  if (error?.code === 'ECONNABORTED') {
    return 'La solicitud tardó demasiado. Verifica tu conexión e intenta de nuevo.';
  }

  if (!error?.response) {
    return 'No se pudo conectar con el servidor. Intenta de nuevo.';
  }

  return error.response.data?.error || error.response.data?.details?.[0] || fallback;
};

export default api;
