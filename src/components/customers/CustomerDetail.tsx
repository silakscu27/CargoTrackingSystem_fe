import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Customer } from '../../types/Customer';
import { getCustomerById } from '../../services/customerService';

const CustomerDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);

  useEffect(() => {
    if (!id) {
      console.error('No customer ID provided');
      setLoading(false);
      setNotFound(true);
      return;
    }

    const fetchCustomer = async () => {
      try {
        setLoading(true);
        const data = await getCustomerById(id);
        setCustomer(data);
        setNotFound(false);
      } catch (err: any) {
        // Log error to console instead of displaying in UI
        if (err.message === 'Customer not found') {
          console.log(`Customer with ID ${id} not found`);
          setNotFound(true);
        } else {
          console.error('Failed to fetch customer details:', err.message || err);
          console.error('Full error details:', err);
        }
        setCustomer(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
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
          <span className="block sm:inline">Customer with ID "{id}" was not found.</span>
        </div>
        <div className="mt-4">
          <button
            onClick={() => navigate('/customers')}
            className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
          >
            Back to List
          </button>
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error! </strong>
          <span className="block sm:inline">Unable to load customer details.</span>
        </div>
        <div className="mt-4">
          <button
            onClick={() => navigate('/customers')}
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
        <h1 className="text-2xl font-bold text-gray-800">Customer Details</h1>
        <button
          onClick={() => navigate('/customers')}
          className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
        >
          Back to List
        </button>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">{customer.companyName}</h2>
        </div>
        
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Company Name</label>
              <p className="text-gray-900">{customer.companyName}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Tax Number</label>
              <p className="text-gray-900">{customer.taxNumber}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">City</label>
              <p className="text-gray-900">{customer.city || 'N/A'}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Country</label>
              <p className="text-gray-900">{customer.country || 'N/A'}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Created At</label>
              <p className="text-gray-900">
                {new Date(customer.createdAt).toLocaleDateString()}{' '}
                {new Date(customer.createdAt).toLocaleTimeString()}
              </p>
            </div>
            
            <div className="mb-4 md:col-span-2">
              <label className="block text-gray-700 text-sm font-bold mb-2">Address</label>
              <p className="text-gray-900">{customer.address || 'N/A'}</p>
            </div>
          </div>
        </div>
        
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end space-x-2">
          <button
            onClick={() => navigate(`/customers/edit/${customer.id}`)}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Edit Customer
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetail;