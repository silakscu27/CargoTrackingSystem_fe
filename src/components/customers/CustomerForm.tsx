import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Customer } from '../../types/Customer';
import { addCustomer, getCustomerById, updateCustomer } from '../../services/customerService';

interface CustomerFormProps {
  isEditing?: boolean;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ isEditing = false }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [formData, setFormData] = useState<Omit<Customer, 'id' | 'createdAt'>>({
    companyName: '',
    taxNumber: '',
    address: '',
    city: '',
    country: '',
    userId: '' // Keep userId in state but don't show in form
  });
  
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [notFound, setNotFound] = useState<boolean>(false);

  useEffect(() => {
    if (isEditing && id) {
      const fetchCustomer = async () => {
        try {
          setLoading(true);
          const customer = await getCustomerById(id);
          // Prefill form with customer data
          setFormData({
            companyName: customer.companyName,
            taxNumber: customer.taxNumber,
            address: customer.address,
            city: customer.city,
            country: customer.country,
            userId: customer.userId
          });
          setNotFound(false);
        } catch (err: any) {
          // Log error to console instead of displaying in UI
          if (err.message === 'Customer not found') {
            console.log(`Customer with ID ${id} not found`);
            setNotFound(true);
          } else {
            console.error('Failed to fetch customer details for editing:', err.message || err);
            console.error('Full error details:', err);
          }
        } finally {
          setLoading(false);
        }
      };

      fetchCustomer();
    }
  }, [isEditing, id]);

  // Show not found message if customer doesn't exist
  if (isEditing && notFound) {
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = (): boolean => {
    if (!formData.companyName.trim()) {
      console.error('Validation failed: Company name is required');
      return false;
    }
    
    if (!formData.taxNumber.trim()) {
      console.error('Validation failed: Tax number is required');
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
        // Update existing customer (without userId)
        const updateData: Partial<Customer> = {
          companyName: formData.companyName,
          taxNumber: formData.taxNumber,
          address: formData.address,
          city: formData.city,
          country: formData.country,
          userId: formData.userId 
        };
        await updateCustomer(id, updateData);
        setSuccess('Customer updated successfully!');
      } else {
        // Add new customer (without userId)
        const addData: Omit<Customer, 'id' | 'createdAt'> = {
          companyName: formData.companyName,
          taxNumber: formData.taxNumber,
          address: formData.address,
          city: formData.city,
          country: formData.country,
          userId: formData.userId
        };
        await addCustomer(addData);
        setSuccess('Customer added successfully!');
      }
      
      // Redirect to customer list after successful submission
      setTimeout(() => {
        navigate('/customers');
      }, 1500);
    } catch (err: any) {
      // Log error to console instead of displaying in UI
      console.error(isEditing 
        ? 'Failed to update customer:' 
        : 'Failed to add customer:', 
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

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        {isEditing ? 'Edit Customer' : 'Add Customer'}
      </h1>
      
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
          <strong className="font-bold">Success! </strong>
          <span className="block sm:inline">{success}</span>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="companyName">
            Company Name *
          </label>
          <input
            type="text"
            id="companyName"
            name="companyName"
            value={formData.companyName}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Enter company name"
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="taxNumber">
            Tax Number *
          </label>
          <input
            type="text"
            id="taxNumber"
            name="taxNumber"
            value={formData.taxNumber}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Enter tax number"
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="address">
            Address
          </label>
          <textarea
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Enter address"
            rows={3}
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="city">
            City
          </label>
          <input
            type="text"
            id="city"
            name="city"
            value={formData.city}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Enter city"
          />
        </div>
        
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="country">
            Country
          </label>
          <input
            type="text"
            id="country"
            name="country"
            value={formData.country}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Enter country"
          />
        </div>
        
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/customers')}
            className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:opacity-50"
          >
            {loading ? 'Saving...' : (isEditing ? 'Update Customer' : 'Add Customer')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CustomerForm;