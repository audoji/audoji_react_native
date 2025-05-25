import axios from 'axios';
import fs from 'fs';
import path from 'path';

describe('API Authentication with Mock Server', () => {
  const baseURL = 'http://localhost:4000';
  let token: string;
  const dbPath = path.join(__dirname, '../scripts/mock-db.json');

  beforeAll(async () => {
    // Clean up users array in mock-db.json
    const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
    db.users = [];
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

    // Register the user before running login tests
    await new Promise((resolve) => setTimeout(resolve, 500)); // Wait for file write
    try {
      await axios.post(`${baseURL}/register`, {
        email: 'testuser@example.com',
        password: 'password123',
        name: 'Test User',
      });
    } catch (e) {
      // Ignore if user already exists
    }
  });

  it('should login and receive a JWT token', async () => {
    const response = await axios.post(`${baseURL}/login`, {
      email: 'testuser@example.com',
      password: 'password123',
    });
    console.log('Login response:', response.data);
    expect(response.status).toBe(200);
    expect(response.data.accessToken).toBeDefined();
    token = response.data.accessToken;
  });

  it('should access a protected route with valid JWT', async () => {
    if (!token) {
      return console.warn('Skipping test: No token from login');
    }
    const response = await axios.get(`${baseURL}/protected`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(response.status).toBe(200);
    expect(Array.isArray(response.data)).toBe(true);
  });

  it('should fail to access protected route with invalid JWT', async () => {
    try {
      await axios.get(`${baseURL}/protected`, {
        headers: { Authorization: 'Bearer invalidtoken' },
      });
    } catch (error: any) {
      expect(error.response.status).toBe(401);
    }
  });

  it('should fail login with wrong credentials', async () => {
    try {
      await axios.post(`${baseURL}/login`, {
        email: 'testuser@example.com',
        password: 'wrongpassword',
      });
    } catch (error: any) {
      expect(error.response.status).toBe(400); // json-server-auth returns 400 for bad credentials
    }
  });
}); 