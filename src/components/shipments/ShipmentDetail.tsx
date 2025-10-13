import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { ShipmentWithCustomerNames } from '../../types/Shipment';
import { getShipmentWithCustomerNames, getContentTypeDisplay, getShipmentStatusDisplay } from '../../services/shipmentService';

const ShipmentDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [shipment, setShipment] = useState<ShipmentWithCustomerNames | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);

  useEffect(() => {
    if (!id) {
      console.error('No shipment ID provided');
      setLoading(false);
      setNotFound(true);
      return;
    }

    const fetchShipment = async () => {
      try {
        setLoading(true);
        const data = await getShipmentWithCustomerNames(id);
        setShipment(data);
        setNotFound(false);
      } catch (err: any) {
        // Log error to console instead of displaying in UI
        if (err.message === 'Shipment not found') {
          console.log(`Shipment with ID ${id} not found`);
          setNotFound(true);
        } else {
          console.error('Failed to fetch shipment details:', err.message || err);
          console.error('Full error details:', err);
        }
        setShipment(null);
      } finally {
        setLoading(false);
      }
    };

    fetchShipment();
  }, [id]);

  // Helper function to get status badge class
  const getStatusBadgeClass = (status: number): string => {
    switch (status) {
      case 0: // Pending
        return 'bg-yellow-100 text-yellow-800';
      case 1: // InTransit
        return 'bg-blue-100 text-blue-800';
      case 2: // Delivered
        return 'bg-green-100 text-green-800';
      case 3: // Cancelled
        return 'bg-red-100 text-red-800';
      case 4: // Returned
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (notFound) {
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

  if (!shipment) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error! </strong>
          <span className="block sm:inline">Unable to load shipment details.</span>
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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Shipment Details</h1>
        <button
          onClick={() => navigate('/shipments')}
          className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
        >
          Back to List
        </button>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Shipment #{shipment.trackingNumber}</h2>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(shipment.status as unknown as number)} mt-2`}>
            {getShipmentStatusDisplay(shipment.status as unknown as number)}
          </span>
        </div>
        
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Tracking Number</label>
              <p className="text-gray-900">{shipment.trackingNumber}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Sender</label>
              <p className="text-gray-900">{shipment.senderCompanyName}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Receiver</label>
              <p className="text-gray-900">{shipment.receiverCompanyName}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Weight</label>
              <p className="text-gray-900">{shipment.weight} kg</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Dimensions</label>
              <p className="text-gray-900">{shipment.dimensions || 'N/A'}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Content Value</label>
              <p className="text-gray-900">${shipment.contentValue.toFixed(2)}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Content Type</label>
              <p className="text-gray-900">{getContentTypeDisplay(shipment.contentType as unknown as number)}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Status</label>
              <p className="text-gray-900">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(shipment.status as unknown as number)}`}>
                  {getShipmentStatusDisplay(shipment.status as unknown as number)}
                </span>
              </p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Current Location</label>
              <p className="text-gray-900">{shipment.currentLocation || 'N/A'}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Estimated Delivery</label>
              <p className="text-gray-900">
                {shipment.estimatedDelivery 
                  ? new Date(shipment.estimatedDelivery).toLocaleDateString() 
                  : 'N/A'}
              </p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Actual Delivery</label>
              <p className="text-gray-900">
                {shipment.actualDelivery 
                  ? new Date(shipment.actualDelivery).toLocaleDateString() 
                  : 'N/A'}
              </p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Created By</label>
              <p className="text-gray-900">{shipment.createdBy}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Created At</label>
              <p className="text-gray-900">
                {new Date(shipment.createdAt).toLocaleDateString()}{' '}
                {new Date(shipment.createdAt).toLocaleTimeString()}
              </p>
            </div>
            
            {shipment.updatedAt && (
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Updated At</label>
                <p className="text-gray-900">
                  {new Date(shipment.updatedAt).toLocaleDateString()}{' '}
                  {new Date(shipment.updatedAt).toLocaleTimeString()}
                </p>
              </div>
            )}
          </div>
        </div>
        
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end space-x-2">
          <button
            onClick={() => navigate(`/shipments/edit/${shipment.id}`)}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Edit Shipment
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShipmentDetail;