import axios from 'axios';

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor for logging or generic setup if needed
apiClient.interceptors.request.use(
    (config) => {
        config.withCredentials = true; // Crucial for cookies
        const companyId = localStorage.getItem('activeCompanyId');
        if (companyId) {
            config.headers['x-company-id'] = companyId;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);


// Response interceptor for error handling
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        // Handle common errors like 401, 500 etc.
        if (error.response?.status === 401) {
            // Handle unauthorized - e.g., redirect to login
            console.error('Unauthorized access');
        }
        return Promise.reject(error);
    }
);

export default apiClient;
