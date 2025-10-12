import type { Customer } from '../types/Customer';
import axios from 'axios';

// Use relative path since we're using a proxy
const API_BASE_URL = '/api';
const CUSTOMERS_ENDPOINT = '/Customers';

// Create an axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for better error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response || error.message);
    return Promise.reject(error);
  }
);

// Get all customers
export const getAllCustomers = async (): Promise<Customer[]> => {
  try {
    const response = await apiClient.get<{ data: Customer[] }>(`${CUSTOMERS_ENDPOINT}/GetAll`);
    return response.data.data || [];
  } catch (error: any) {
    console.error('Error in getAllCustomers:', error.response?.data || error.message);
    if (error.response) {
      // Server responded with error status
      if (error.response.status === 404) {
        // Endpoint not found - return empty array
        return [];
      }
      throw new Error(`Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('Network error: Unable to reach the server. Please check if the backend is running.');
    } else {
      // Something else happened
      throw new Error(`Request failed: ${error.message}`);
    }
  }
};

// Get customer by ID
export const getCustomerById = async (id: string): Promise<Customer> => {
  try {
    const response = await apiClient.get<{ data: Customer }>(`${CUSTOMERS_ENDPOINT}/GetById/${id}`);
    return response.data.data;
  } catch (error: any) {
    console.error(`Error in getCustomerById (${id}):`, error.response?.data || error.message);
    if (error.response) {
      if (error.response.status === 404) {
        throw new Error('Customer not found');
      }
      throw new Error(`Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      throw new Error('Network error: Unable to reach the server. Please check if the backend is running.');
    } else {
      throw new Error(`Request failed: ${error.message}`);
    }
  }
};


// Add a new customer
export const addCustomer = async (customer: Omit<Customer, 'id' | 'createdAt'>): Promise<Customer> => {
  try {
    const response = await apiClient.post<{ data: Customer }>(`${CUSTOMERS_ENDPOINT}/Create`, customer);
    return response.data.data;
  } catch (error: any) {
    console.error('Error in addCustomer:', error.response?.data || error.message);
    if (error.response) {
      throw new Error(`Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('Network error: Unable to reach the server. Please check if the backend is running.');
    } else {
      // Something else happened
      throw new Error(`Request failed: ${error.message}`);
    }
  }
};

export const updateCustomer = async (
  id: string, 
  customer: Partial<Omit<Customer, 'id' | 'createdAt'>>
): Promise<Customer> => {
  try {
    const payload = { id, ...customer };
    const response = await apiClient.put<{ data: Customer }>(
      `${CUSTOMERS_ENDPOINT}/Update`,
      payload
    );
    return response.data.data;
  } catch (error: any) {
    console.error(`Error in updateCustomer (${id}):`, error.response?.data || error.message);
    if (error.response) {
      throw new Error(`Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      throw new Error('Network error: Unable to reach the server. Please check if the backend is running.');
    } else {
      throw new Error(`Request failed: ${error.message}`);
    }
  }
};
