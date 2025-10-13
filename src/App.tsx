import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import CustomerList from './components/customers/CustomerList';
import CustomerForm from './components/customers/CustomerForm';
import CustomerDetail from './components/customers/CustomerDetail';
import LoginForm from './components/auth/LoginForm';
// Add imports for shipment components
import ShipmentList from './components/shipments/ShipmentList';
import ShipmentForm from './components/shipments/ShipmentForm';
import ShipmentDetail from './components/shipments/ShipmentDetail';

// Add imports for warehouse components
import WarehouseList from './components/warehouses/WarehouseList';
import WarehouseForm from './components/warehouses/WarehouseForm';
import WarehouseDetail from './components/warehouses/WarehouseDetail';

const App: React.FC = () => {
  // Login durumunu state ile yönet
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  // Check token validity on app load
  useEffect(() => {
    const token = localStorage.getItem('token');
    console.log('Token on app load:', token);
    if (token) {
      // Simple check - in a real app, you might want to verify the token with the server
      setIsLoggedIn(true);
    }
  }, []);

  // Login success handler
  const handleLoginSuccess = () => {
    console.log('Login success handler called');
    setIsLoggedIn(true);
  };

  // Logout fonksiyonu
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    setIsLoggedIn(false);
  };

  // Log authentication state changes
  useEffect(() => {
    console.log('Authentication state changed:', isLoggedIn);
  }, [isLoggedIn]);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Navbar */}
        {isLoggedIn && (
          <nav className="bg-blue-600 text-white shadow-md">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
              <Link to="/customers" className="text-xl font-bold">Cargo Tracking</Link>
              <div className="space-x-4">
                <Link to="/customers" className="hover:text-gray-200">Customers</Link>
                <Link to="/customers/add" className="hover:text-gray-200">Add Customer</Link>
                {/* Add shipment navigation links */}
                <Link to="/shipments" className="hover:text-gray-200">Shipments</Link>
                <Link to="/shipments/add" className="hover:text-gray-200">Add Shipment</Link>
                {/* Add warehouse navigation links */}
                <Link to="/warehouses" className="hover:text-gray-200">Warehouses</Link>
                <Link to="/warehouses/add" className="hover:text-gray-200">Add Warehouse</Link>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-700 text-white font-semibold py-1 px-3 rounded"
                >
                  Logout
                </button>
              </div>
            </div>
          </nav>
        )}

        {/* Page Content */}
        <main className="container mx-auto px-4 py-6">
          <Routes>
            {/* Login route */}
            <Route
              path="/login"
              element={
                isLoggedIn ? (
                  <Navigate to="/customers" replace />
                ) : (
                  <LoginForm onLoginSuccess={handleLoginSuccess} />
                )
              }
            />

            {/* Protected routes */}
            <Route path="/customers" element={isLoggedIn ? <CustomerList /> : <Navigate to="/login" replace />} />
            <Route path="/customers/add" element={isLoggedIn ? <CustomerForm /> : <Navigate to="/login" replace />} />
            <Route path="/customers/edit/:id" element={isLoggedIn ? <CustomerForm isEditing /> : <Navigate to="/login" replace />} />
            <Route path="/customers/:id" element={isLoggedIn ? <CustomerDetail /> : <Navigate to="/login" replace />} />

            {/* Shipment routes */}
            <Route path="/shipments" element={isLoggedIn ? <ShipmentList /> : <Navigate to="/login" replace />} />
            <Route path="/shipments/add" element={isLoggedIn ? <ShipmentForm /> : <Navigate to="/login" replace />} />
            <Route path="/shipments/edit/:id" element={isLoggedIn ? <ShipmentForm isEditing /> : <Navigate to="/login" replace />} />
            <Route path="/shipments/:id" element={isLoggedIn ? <ShipmentDetail /> : <Navigate to="/login" replace />} />

            {/* Warehouse routes */}
            <Route path="/warehouses" element={isLoggedIn ? <WarehouseList /> : <Navigate to="/login" replace />} />
            <Route path="/warehouses/add" element={isLoggedIn ? <WarehouseForm /> : <Navigate to="/login" replace />} />
            <Route path="/warehouses/edit/:id" element={isLoggedIn ? <WarehouseForm isEditing /> : <Navigate to="/login" replace />} />
            <Route path="/warehouses/:id" element={isLoggedIn ? <WarehouseDetail /> : <Navigate to="/login" replace />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to={isLoggedIn ? "/customers" : "/login"} replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;