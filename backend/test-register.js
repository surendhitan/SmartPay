const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000';

async function testRegister() {
    const userData = {
        fullName: 'Test User',
        email: `testuser_${Date.now()}@example.com`,
        password: 'password123',
        vpa: `testuser_${Date.now()}@paytm`
    };

    console.log('Attempting to register user with:', userData);

    try {
        const response = await axios.post(`${API_BASE_URL}/api/auth/register`, userData);

        console.log('Response Status:', response.status);
        console.log('Response Data:', JSON.stringify(response.data, null, 2));

    } catch (error) {
        if (error.response) {
            console.error('Response Error Status:', error.response.status);
            console.error('Response Error Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Connection/Network Error:', error.message);
        }
    }
}

testRegister();
