import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Warehouse } from '../../types/Warehouse';
import { getWarehouseById } from '../../services/warehouseService';

const WarehouseDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [warehouse, setWarehouse] = useState<Warehouse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);

  useEffect(() => {
    if (!id) {
      console.error('No warehouse ID provided');
      setLoading(false);
      setNotFound(true);
      return;
    }

    const fetchWarehouse = async () => {
      try {
        setLoading(true);
        const data = await getWarehouseById(id);
        setWarehouse(data);
        setNotFound(false);
      } catch (err: any) {
        // Log error to console instead of displaying in UI
        if (err.message === 'Warehouse not found') {
          console.log(`Warehouse with ID ${id} not found`);
          setNotFound(true);
        } else {
          console.error('Failed to fetch warehouse details:', err.message || err);
          console.error('Full error details:', err);
        }
        setWarehouse(null);
      } finally {
        setLoading(false);
      }
    };

    fetchWarehouse();
  }, [id]);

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
          <span className="block sm:inline">Warehouse with ID "{id}" was not found.</span>
        </div>
        <div className="mt-4">
          <button
            onClick={() => navigate('/warehouses')}
            className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
          >
            Back to List
          </button>
        </div>
      </div>
    );
  }

  if (!warehouse) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error! </strong>
          <span className="block sm:inline">Unable to load warehouse details.</span>
        </div>
        <div className="mt-4">
          <button
            onClick={() => navigate('/warehouses')}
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
        <h1 className="text-2xl font-bold text-gray-800">Warehouse Details</h1>
        <button
          onClick={() => navigate('/warehouses')}
          className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
        >
          Back to List
        </button>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">{warehouse.name}</h2>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-2">
            {warehouse.code}
          </span>
          {warehouse.isActive ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-2 ml-2">
              Active
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 mt-2 ml-2">
              Inactive
            </span>
          )}
        </div>
        
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Warehouse Name</label>
              <p className="text-gray-900">{warehouse.name}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Warehouse Code</label>
              <p className="text-gray-900">{warehouse.code}</p>
            </div>
            
            <div className="mb-4 md:col-span-2">
              <label className="block text-gray-700 text-sm font-bold mb-2">Address</label>
              <p className="text-gray-900">{warehouse.address || 'N/A'}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">City</label>
              <p className="text-gray-900">{warehouse.city || 'N/A'}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Country</label>
              <p className="text-gray-900">{warehouse.country || 'N/A'}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Phone</label>
              <p className="text-gray-900">{warehouse.phone || 'N/A'}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Status</label>
              <p className="text-gray-900">
                {warehouse.isActive ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    Inactive
                  </span>
                )}
              </p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Created At</label>
              <p className="text-gray-900">
                {new Date(warehouse.createdAt).toLocaleDateString()}{' '}
                {new Date(warehouse.createdAt).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>
        
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end space-x-2">
          <button
            onClick={() => navigate(`/warehouses/edit/${warehouse.id}`)}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Edit Warehouse
          </button>
        </div>
      </div>
    </div>
  );
};

export default WarehouseDetail;