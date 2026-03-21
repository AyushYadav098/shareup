import axios from 'axios';

const API = import.meta.env.VITE_API_URL || '';

axios.defaults.baseURL = API;

export default axios;
