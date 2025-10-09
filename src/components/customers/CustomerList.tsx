import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Customer } from '../../types/Customer';
import { getAllCustomers } from '../../services/customerService';

const CustomerList: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        const data = await getAllCustomers();
        setCustomers(data);
      } catch (err: any) {
        // Log error to console instead of displaying in UI
        console.error('Failed to fetch customers:', err.message || err);
        console.error('Full error details:', err);
        // Set customers to empty array to avoid undefined state
        setCustomers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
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
        <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
        <Link 
          to="/customers/add" 
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Add Customer
        </Link>
      </div>

      {customers.length === 0 ? (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">No customers found. </strong>
          <span className="block sm:inline">There are no customers in the system yet.</span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-lg overflow-hidden">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Company Name</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Tax Number</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">City</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Country</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Created At</th>
                <th className="py-3 px-4 text-left text-gray-600 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-4">{customer.companyName}</td>
                  <td className="py-3 px-4">{customer.taxNumber}</td>
                  <td className="py-3 px-4">{customer.city}</td>
                  <td className="py-3 px-4">{customer.country}</td>
                  <td className="py-3 px-4">
                    {new Date(customer.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex space-x-2">
                      <Link 
                        to={`/customers/${customer.id}`} 
                        className="bg-green-500 hover:bg-green-700 text-white py-1 px-3 rounded text-sm"
                      >
                        View
                      </Link>
                      <Link 
                        to={`/customers/edit/${customer.id}`} 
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

export default CustomerList;