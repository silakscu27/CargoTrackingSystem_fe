import type { Shipment, ShipmentWithCustomerNames } from '../types/Shipment';
import type { Customer } from '../types/Customer';
import axios from 'axios';
import { getAllCustomers, getCustomerById } from './customerService';

// Use relative path since we're using a proxy
const API_BASE_URL = '/api';
const SHIPMENTS_ENDPOINT = '/Shipments';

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

// Get all shipments
export const getAllShipments = async (): Promise<Shipment[]> => {
  try {
    const response = await apiClient.get<{ data: Shipment[] }>(`${SHIPMENTS_ENDPOINT}/GetAll`);
    return response.data.data || [];
  } catch (error: any) {
    console.error('Error in getAllShipments:', error.response?.data || error.message);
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

// Get shipment by ID
export const getShipmentById = async (id: string): Promise<Shipment> => {
  try {
    const response = await apiClient.get<{ data: Shipment }>(`${SHIPMENTS_ENDPOINT}/GetById/${id}`);
    return response.data.data;
  } catch (error: any) {
    console.error(`Error in getShipmentById (${id}):`, error.response?.data || error.message);
    if (error.response) {
      if (error.response.status === 404) {
        throw new Error('Shipment not found');
      }
      throw new Error(`Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      throw new Error('Network error: Unable to reach the server. Please check if the backend is running.');
    } else {
      throw new Error(`Request failed: ${error.message}`);
    }
  }
};

// Add a new shipment
export const addShipment = async (shipment: Omit<Shipment, 'id' | 'createdAt'>): Promise<Shipment> => {
  try {
    const response = await apiClient.post<{ data: Shipment }>(`${SHIPMENTS_ENDPOINT}/Create`, shipment);
    return response.data.data;
  } catch (error: any) {
    console.error('Error in addShipment:', error.response?.data || error.message);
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

// Update an existing shipment
export const updateShipment = async (
  id: string, 
  shipment: Partial<Omit<Shipment, 'id' | 'createdAt'>>
): Promise<Shipment> => {
  try {
    const payload = { id, ...shipment };
    const response = await apiClient.put<{ data: Shipment }>(
      `${SHIPMENTS_ENDPOINT}/Update`,
      payload
    );
    return response.data.data;
  } catch (error: any) {
    console.error(`Error in updateShipment (${id}):`, error.response?.data || error.message);
    if (error.response) {
      throw new Error(`Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      throw new Error('Network error: Unable to reach the server. Please check if the backend is running.');
    } else {
      throw new Error(`Request failed: ${error.message}`);
    }
  }
};

// Get all shipments with customer names
export const getAllShipmentsWithCustomerNames = async (): Promise<ShipmentWithCustomerNames[]> => {
  try {
    // Fetch all shipments
    const shipments = await getAllShipments();
    
    // Fetch all customers for mapping
    const customers = await getAllCustomers();
    
    // Create a map for quick lookup
    const customerMap = new Map<string, Customer>();
    customers.forEach(customer => {
      customerMap.set(customer.id, customer);
    });
    
    // Map shipments with customer names
    const shipmentsWithNames: ShipmentWithCustomerNames[] = shipments.map(shipment => {
      const sender = customerMap.get(shipment.senderCustomerId);
      const receiver = customerMap.get(shipment.receiverCustomerId);
      
      return {
        ...shipment,
        senderCompanyName: sender ? sender.companyName : 'Unknown Sender',
        receiverCompanyName: receiver ? receiver.companyName : 'Unknown Receiver'
      };
    });
    
    return shipmentsWithNames;
  } catch (error: any) {
    console.error('Error in getAllShipmentsWithCustomerNames:', error.message || error);
    throw error;
  }
};

// Get shipment with customer names
export const getShipmentWithCustomerNames = async (id: string): Promise<ShipmentWithCustomerNames> => {
  try {
    // Fetch the shipment
    const shipment = await getShipmentById(id);
    
    // Fetch sender and receiver customers
    const [sender, receiver] = await Promise.all([
      getCustomerById(shipment.senderCustomerId),
      getCustomerById(shipment.receiverCustomerId)
    ]);
    
    // Return shipment with customer names
    return {
      ...shipment,
      senderCompanyName: sender.companyName,
      receiverCompanyName: receiver.companyName
    };
  } catch (error: any) {
    console.error(`Error in getShipmentWithCustomerNames (${id}):`, error.message || error);
    throw error;
  }
};

// Enum mappings for ContentType
export const ContentTypeMap: Record<string, string> = {
  '0': 'Document',
  '1': 'Electronics',
  '2': 'Clothing',
  '3': 'Perishable',
  '4': 'Other'
};

// Enum mappings for ShipmentStatus
export const ShipmentStatusMap: Record<string, string> = {
  '0': 'Pending',
  '1': 'In Transit',
  '2': 'Delivered',
  '3': 'Cancelled',
  '4': 'Returned'
};

// Helper function to get display text for content type
export const getContentTypeDisplay = (contentType: number | string): string => {
  const key = typeof contentType === 'number' ? contentType.toString() : contentType;
  return ContentTypeMap[key] || 'Unknown';
};

// Helper function to get display text for shipment status
export const getShipmentStatusDisplay = (status: number | string): string => {
  const key = typeof status === 'number' ? status.toString() : status;
  return ShipmentStatusMap[key] || 'Unknown';
};