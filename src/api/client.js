import axios from 'axios';

const client = axios.create({ baseURL: '/api', timeout: 20000 });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('milen_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message || err.message || 'Something went wrong';
    return Promise.reject(new Error(msg));
  }
);

export default client;