import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Warehouse } from '../../types/Warehouse';
import { getAllWarehouses } from '../../services/warehouseService';

const WarehouseList: React.FC = () => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        setLoading(true);
        const data = await getAllWarehouses();
        setWarehouses(data);
      } catch (err: any) {
        // Log error to console instead of displaying in UI
        console.error('Failed to fetch warehouses:', err.message || err);
        console.error('Full error details:', err);
        // Set warehouses to empty array to avoid undefined state
        setWarehouses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchWarehouses();
  }, []);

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
        <h1 className="text-2xl font-bold text-gray-800">Warehouses</h1>
        <Link 
          to="/warehouses/add" 
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Add Warehouse
        </Link>
      </div>

      {warehouses.length === 0 ? (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">No warehouses found. </strong>
          <span className="block sm:inline">There are no warehouses in the system yet.</span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-lg overflow-hidden">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Name</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Code</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Address</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">City</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Country</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Phone</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Status</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Created At</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {warehouses.map((warehouse) => (
                <tr key={warehouse.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-4">{warehouse.name}</td>
                  <td className="py-3 px-4">{warehouse.code}</td>
                  <td className="py-3 px-4">{warehouse.address}</td>
                  <td className="py-3 px-4">{warehouse.city}</td>
                  <td className="py-3 px-4">{warehouse.country}</td>
                  <td className="py-3 px-4">{warehouse.phone}</td>
                  <td className="py-3 px-4">
                    {warehouse.isActive ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Inactive
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {new Date(warehouse.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex space-x-2">
                      <Link 
                        to={`/warehouses/${warehouse.id}`} 
                        className="bg-green-500 hover:bg-green-700 text-white py-1 px-3 rounded text-sm"
                      >
                        View
                      </Link>
                      <Link 
                        to={`/warehouses/edit/${warehouse.id}`} 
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

export default WarehouseList;