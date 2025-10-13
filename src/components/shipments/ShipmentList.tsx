import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ShipmentWithCustomerNames } from '../../types/Shipment';
import { getAllShipmentsWithCustomerNames, getContentTypeDisplay, getShipmentStatusDisplay } from '../../services/shipmentService';

const ShipmentList: React.FC = () => {
  const [shipments, setShipments] = useState<ShipmentWithCustomerNames[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchShipments = async () => {
      try {
        setLoading(true);
        const data = await getAllShipmentsWithCustomerNames();
        setShipments(data);
      } catch (err: any) {
        // Log error to console instead of displaying in UI
        console.error('Failed to fetch shipments:', err.message || err);
        console.error('Full error details:', err);
        // Set shipments to empty array to avoid undefined state
        setShipments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchShipments();
  }, []);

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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Shipments</h1>
        <Link 
          to="/shipments/add" 
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Add Shipment
        </Link>
      </div>

      {shipments.length === 0 ? (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">No shipments found. </strong>
          <span className="block sm:inline">There are no shipments in the system yet.</span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-lg overflow-hidden">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Tracking Number</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Sender</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Receiver</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Content Value</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Content Type</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Status</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Current Location</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Created By</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Created At</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shipments.map((shipment) => (
                <tr key={shipment.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-4">{shipment.trackingNumber}</td>
                  <td className="py-3 px-4">{shipment.senderCompanyName}</td>
                  <td className="py-3 px-4">{shipment.receiverCompanyName}</td>
                  <td className="py-3 px-4">${shipment.contentValue.toFixed(2)}</td>
                  <td className="py-3 px-4">{getContentTypeDisplay(shipment.contentType as unknown as number)}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(shipment.status as unknown as number)}`}>
                      {getShipmentStatusDisplay(shipment.status as unknown as number)}
                    </span>
                  </td>
                  <td className="py-3 px-4">{shipment.currentLocation}</td>
                  <td className="py-3 px-4">{shipment.createdBy}</td>
                  <td className="py-3 px-4">
                    {new Date(shipment.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex space-x-2">
                      <Link 
                        to={`/shipments/${shipment.id}`} 
                        className="bg-green-500 hover:bg-green-700 text-white py-1 px-3 rounded text-sm"
                      >
                        View
                      </Link>
                      <Link 
                        to={`/shipments/edit/${shipment.id}`} 
                        className="bg-blue-500 hover:bg-blue-700 text-white py-1 px-3 rounded text-sm"
                      >
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ShipmentList;