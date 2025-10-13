import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Warehouse } from '../../types/Warehouse';
import { addWarehouse, getWarehouseById, updateWarehouse } from '../../services/warehouseService';

interface WarehouseFormProps {
  isEditing?: boolean;
}

const WarehouseForm: React.FC<WarehouseFormProps> = ({ isEditing = false }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [formData, setFormData] = useState<Omit<Warehouse, 'id' | 'createdAt'>>({
    name: '',
    code: '',
    address: '',
    city: '',
    country: '',
    phone: '',
    isActive: true,
  });
  
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [notFound, setNotFound] = useState<boolean>(false);

  useEffect(() => {
    if (isEditing && id) {
      const fetchWarehouse = async () => {
        try {
          setLoading(true);
          const warehouse = await getWarehouseById(id);
          // Prefill form with warehouse data
          setFormData({
            name: warehouse.name,
            code: warehouse.code,
            address: warehouse.address,
            city: warehouse.city,
            country: warehouse.country,
            phone: warehouse.phone,
            isActive: warehouse.isActive,
          });
          setNotFound(false);
        } catch (err: any) {
          // Log error to console instead of displaying in UI
          if (err.message === 'Warehouse not found') {
            console.log(`Warehouse with ID ${id} not found`);
            setNotFound(true);
          } else {
            console.error('Failed to fetch warehouse details for editing:', err.message || err);
            console.error('Full error details:', err);
          }
        } finally {
          setLoading(false);
        }
      };

      fetchWarehouse();
    }
  }, [isEditing, id]);

  // Show not found message if warehouse doesn't exist
  if (isEditing && notFound) {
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      console.error('Validation failed: Warehouse name is required');
      return false;
    }
    
    if (!formData.code.trim()) {
      console.error('Validation failed: Warehouse code is required');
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
        // Update existing warehouse
        const updateData: Partial<Warehouse> = {
          name: formData.name,
          code: formData.code,
          address: formData.address,
          city: formData.city,
          country: formData.country,
          phone: formData.phone,
          isActive: formData.isActive,
        };
        await updateWarehouse(id, updateData);
        setSuccess('Warehouse updated successfully!');
      } else {
        // Add new warehouse
        const addData: Omit<Warehouse, 'id' | 'createdAt'> = {
          name: formData.name,
          code: formData.code,
          address: formData.address,
          city: formData.city,
          country: formData.country,
          phone: formData.phone,
          isActive: formData.isActive,
        };
        await addWarehouse(addData);
        setSuccess('Warehouse added successfully!');
      }
      
      // Redirect to warehouse list after successful submission
      setTimeout(() => {
        navigate('/warehouses');
      }, 1500);
    } catch (err: any) {
      // Log error to console instead of displaying in UI
      console.error(isEditing 
        ? 'Failed to update warehouse:' 
        : 'Failed to add warehouse:', 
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
        {isEditing ? 'Edit Warehouse' : 'Add Warehouse'}
      </h1>
      
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
          <strong className="font-bold">Success! </strong>
          <span className="block sm:inline">{success}</span>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
              Warehouse Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="Enter warehouse name"
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="code">
              Warehouse Code *
            </label>
            <input
              type="text"
              id="code"
              name="code"
              value={formData.code}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="Enter warehouse code"
            />
          </div>
          
          <div className="mb-4 md:col-span-2">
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
          
          <div className="mb-4">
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
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="phone">
              Phone
            </label>
            <input
              type="text"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="Enter phone number"
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="isActive">
              Active
            </label>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isActive"
                name="isActive"
                checked={formData.isActive}
                onChange={handleCheckboxChange}
                className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <label htmlFor="isActive" className="ml-2 block text-sm text-gray-700">
                Is this warehouse active?
              </label>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/warehouses')}
            className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:opacity-50"
          >
            {loading ? 'Saving...' : (isEditing ? 'Update Warehouse' : 'Add Warehouse')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default WarehouseForm;