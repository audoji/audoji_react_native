import axios from 'axios';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3001/v1'; // Use mock server for local testing

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  // ... other config ...
}); 