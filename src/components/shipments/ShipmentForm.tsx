import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Shipment } from '../../types/Shipment';
import { addShipment, getShipmentById, updateShipment, ContentTypeMap, ShipmentStatusMap } from '../../services/shipmentService';
import { getAllCustomers } from '../../services/customerService';

interface ShipmentFormProps {
  isEditing?: boolean;
}

const ShipmentForm: React.FC<ShipmentFormProps> = ({ isEditing = false }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [formData, setFormData] = useState<Omit<Shipment, 'id' | 'createdAt'>>({
    trackingNumber: '',
    senderCustomerId: '',
    receiverCustomerId: '',
    weight: 0,
    dimensions: '',
    contentValue: 0,
    contentType: '',
    status: '',
    currentLocation: '',
    estimatedDelivery: '',
    actualDelivery: '',
    createdBy: '',
  });
  
  const [customers, setCustomers] = useState<{id: string, companyName: string}[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [customersLoading, setCustomersLoading] = useState<boolean>(true);
  const [success, setSuccess] = useState<string | null>(null);
  const [notFound, setNotFound] = useState<boolean>(false);

  // Load customers for dropdowns
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setCustomersLoading(true);
        const data = await getAllCustomers();
        setCustomers(data.map(customer => ({
          id: customer.id,
          companyName: customer.companyName
        })));
      } catch (err: any) {
        console.error('Failed to fetch customers:', err.message || err);
        setCustomers([]);
      } finally {
        setCustomersLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  useEffect(() => {
    if (isEditing && id) {
      const fetchShipment = async () => {
        try {
          setLoading(true);
          const shipment = await getShipmentById(id);
          // Prefill form with shipment data
          setFormData({
            trackingNumber: shipment.trackingNumber,
            senderCustomerId: shipment.senderCustomerId,
            receiverCustomerId: shipment.receiverCustomerId,
            weight: shipment.weight,
            dimensions: shipment.dimensions,
            contentValue: shipment.contentValue,
            contentType: shipment.contentType,
            status: shipment.status,
            currentLocation: shipment.currentLocation,
            estimatedDelivery: shipment.estimatedDelivery || '',
            actualDelivery: shipment.actualDelivery || '',
            createdBy: shipment.createdBy,
          });
          setNotFound(false);
        } catch (err: any) {
          // Log error to console instead of displaying in UI
          if (err.message === 'Shipment not found') {
            console.log(`Shipment with ID ${id} not found`);
            setNotFound(true);
          } else {
            console.error('Failed to fetch shipment details for editing:', err.message || err);
            console.error('Full error details:', err);
          }
        } finally {
          setLoading(false);
        }
      };

      fetchShipment();
    }
  }, [isEditing, id]);

  // Show not found message if shipment doesn't exist
  if (isEditing && notFound) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Not Found! </strong>
          <span className="block sm:inline">Shipment with ID "{id}" was not found.</span>
        </div>
        <div className="mt-4">
          <button
            onClick={() => navigate('/shipments')}
            className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
          >
            Back to List
          </button>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    // For contentType and status, we need to handle both number and string values
    if (name === 'contentType' || name === 'status') {
      const numericValue = parseInt(value, 10);
      setFormData(prev => ({ ...prev, [name]: isNaN(numericValue) ? value : numericValue }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const validateForm = (): boolean => {
    if (!formData.trackingNumber.trim()) {
      console.error('Validation failed: Tracking number is required');
      return false;
    }
    
    if (!formData.senderCustomerId.trim()) {
      console.error('Validation failed: Sender customer is required');
      return false;
    }
    
    if (!formData.receiverCustomerId.trim()) {
      console.error('Validation failed: Receiver customer is required');
      return false;
    }
    
    if (formData.contentType === '' || formData.contentType === undefined || formData.contentType === null) {
      console.error('Validation failed: Content type is required');
      return false;
    }
    
    if (formData.status === '' || formData.status === undefined || formData.status === null) {
      console.error('Validation failed: Status is required');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setLoading(true);
      
      if (isEditing && id) {
        // Update existing shipment
        const updateData: Partial<Shipment> = {
          trackingNumber: formData.trackingNumber,
          senderCustomerId: formData.senderCustomerId,
          receiverCustomerId: formData.receiverCustomerId,
          weight: formData.weight,
          dimensions: formData.dimensions,
          contentValue: formData.contentValue,
          contentType: formData.contentType,
          status: formData.status,
          currentLocation: formData.currentLocation,
          estimatedDelivery: formData.estimatedDelivery || undefined,
          actualDelivery: formData.actualDelivery || undefined,
          createdBy: formData.createdBy,
        };
        await updateShipment(id, updateData);
        setSuccess('Shipment updated successfully!');
      } else {
        // Add new shipment
        const addData: Omit<Shipment, 'id' | 'createdAt'> = {
          trackingNumber: formData.trackingNumber,
          senderCustomerId: formData.senderCustomerId,
          receiverCustomerId: formData.receiverCustomerId,
          weight: formData.weight,
          dimensions: formData.dimensions,
          contentValue: formData.contentValue,
          contentType: formData.contentType,
          status: formData.status,
          currentLocation: formData.currentLocation,
          estimatedDelivery: formData.estimatedDelivery || '',
          actualDelivery: formData.actualDelivery || '',
          createdBy: formData.createdBy,
        };
        await addShipment(addData);
        setSuccess('Shipment added successfully!');
      }
      
      // Redirect to shipment list after successful submission
      setTimeout(() => {
        navigate('/shipments');
      }, 1500);
    } catch (err: any) {
      // Log error to console instead of displaying in UI
      console.error(isEditing 
        ? 'Failed to update shipment:' 
        : 'Failed to add shipment:', 
        err.message || err);
      console.error('Full error details:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditing) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Get enum keys for dropdowns
  const contentTypeOptions = Object.entries(ContentTypeMap);
  const statusOptions = Object.entries(ShipmentStatusMap);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        {isEditing ? 'Edit Shipment' : 'Add Shipment'}
      </h1>
      
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
          <strong className="font-bold">Success! </strong>
          <span className="block sm:inline">{success}</span>
        </div>
      )}
      
      {(loading || customersLoading) && (
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      )}
      
      {!loading && !customersLoading && (
        <form onSubmit={handleSubmit} className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="trackingNumber">
                Tracking Number *
              </label>
              <input
                type="text"
                id="trackingNumber"
                name="trackingNumber"
                value={formData.trackingNumber}
                onChange={handleChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Enter tracking number"
              />
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="senderCustomerId">
                Sender *
              </label>
              <select
                id="senderCustomerId"
                name="senderCustomerId"
                value={formData.senderCustomerId}
                onChange={handleChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              >
                <option value="">Select Sender</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.companyName}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="receiverCustomerId">
                Receiver *
              </label>
              <select
                id="receiverCustomerId"
                name="receiverCustomerId"
                value={formData.receiverCustomerId}
                onChange={handleChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              >
                <option value="">Select Receiver</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.companyName}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="weight">
                Weight (kg)
              </label>
              <input
                type="number"
                id="weight"
                name="weight"
                value={formData.weight}
                onChange={handleNumberChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Enter weight"
                min="0"
                step="0.01"
              />
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="dimensions">
                Dimensions
              </label>
              <input
                type="text"
                id="dimensions"
                name="dimensions"
                value={formData.dimensions}
                onChange={handleChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Enter dimensions (e.g., 10x20x30 cm)"
              />
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="contentValue">
                Content Value
              </label>
              <input
                type="number"
                id="contentValue"
                name="contentValue"
                value={formData.contentValue}
                onChange={handleNumberChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Enter content value"
                min="0"
                step="0.01"
              />
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="contentType">
                Content Type *
              </label>
              <select
                id="contentType"
                name="contentType"
                value={formData.contentType}
                onChange={handleSelectChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              >
                <option value="">Select Content Type</option>
                {contentTypeOptions.map(([key, value]) => (
                  <option key={key} value={key}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="status">
                Status *
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleSelectChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              >
                <option value="">Select Status</option>
                {statusOptions.map(([key, value]) => (
                  <option key={key} value={key}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="currentLocation">
                Current Location
              </label>
              <input
                type="text"
                id="currentLocation"
                name="currentLocation"
                value={formData.currentLocation}
                onChange={handleChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Enter current location"
              />
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="estimatedDelivery">
                Estimated Delivery
              </label>
              <input
                type="date"
                id="estimatedDelivery"
                name="estimatedDelivery"
                value={formData.estimatedDelivery}
                onChange={handleChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              />
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="actualDelivery">
                Actual Delivery
              </label>
              <input
                type="date"
                id="actualDelivery"
                name="actualDelivery"
                value={formData.actualDelivery}
                onChange={handleChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              />
            </div>
            
            <div className="mb-4 md:col-span-2">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="createdBy">
                Created By
              </label>
              <input
                type="text"
                id="createdBy"
                name="createdBy"
                value={formData.createdBy}
                onChange={handleChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Enter creator name"
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/shipments')}
              className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:opacity-50"
            >
              {loading ? 'Saving...' : (isEditing ? 'Update Shipment' : 'Add Shipment')}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ShipmentForm;