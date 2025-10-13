import type { Warehouse } from '../types/Warehouse';
import axios from 'axios';

// Use relative path since we're using a proxy
const API_BASE_URL = '/api';
const WAREHOUSES_ENDPOINT = '/Warehouses';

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

// Get all warehouses
export const getAllWarehouses = async (): Promise<Warehouse[]> => {
  try {
    const response = await apiClient.get<{ data: Warehouse[] }>(`${WAREHOUSES_ENDPOINT}/GetAll`);
    return response.data.data || [];
  } catch (error: any) {
    console.error('Error in getAllWarehouses:', error.response?.data || error.message);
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

// Get warehouse by ID
export const getWarehouseById = async (id: string): Promise<Warehouse> => {
  try {
    const response = await apiClient.get<{ data: Warehouse }>(`${WAREHOUSES_ENDPOINT}/GetById/${id}`);
    return response.data.data;
  } catch (error: any) {
    console.error(`Error in getWarehouseById (${id}):`, error.response?.data || error.message);
    if (error.response) {
      if (error.response.status === 404) {
        throw new Error('Warehouse not found');
      }
      throw new Error(`Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      throw new Error('Network error: Unable to reach the server. Please check if the backend is running.');
    } else {
      throw new Error(`Request failed: ${error.message}`);
    }
  }
};

// Add a new warehouse
export const addWarehouse = async (warehouse: Omit<Warehouse, 'id' | 'createdAt'>): Promise<Warehouse> => {
  try {
    const response = await apiClient.post<{ data: Warehouse }>(`${WAREHOUSES_ENDPOINT}/Create`, warehouse);
    return response.data.data;
  } catch (error: any) {
    console.error('Error in addWarehouse:', error.response?.data || error.message);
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

// Update an existing warehouse
export const updateWarehouse = async (
  id: string, 
  warehouse: Partial<Omit<Warehouse, 'id' | 'createdAt'>>
): Promise<Warehouse> => {
  try {
    const payload = { id, ...warehouse };
    const response = await apiClient.put<{ data: Warehouse }>(
      `${WAREHOUSES_ENDPOINT}/Update`,
      payload
    );
    return response.data.data;
  } catch (error: any) {
    console.error(`Error in updateWarehouse (${id}):`, error.response?.data || error.message);
    if (error.response) {
      throw new Error(`Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      throw new Error('Network error: Unable to reach the server. Please check if the backend is running.');
    } else {
      throw new Error(`Request failed: ${error.message}`);
    }
  }
};