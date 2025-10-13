import type { Customer } from './Customer';

export interface Shipment {
  id: string;
  trackingNumber: string;
  senderCustomerId: string;
  receiverCustomerId: string;
  weight: number;
  dimensions: string;
  contentValue: number;
  contentType: number | string;
  status: number | string;
  currentLocation: string;
  estimatedDelivery?: string;
  actualDelivery?: string;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
}

// Extended interface for display purposes
export interface ShipmentWithCustomerNames extends Shipment {
  senderCompanyName: string;
  receiverCompanyName: string;
}