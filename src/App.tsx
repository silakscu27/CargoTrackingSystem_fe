import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import CustomerList from './components/customers/CustomerList';
import CustomerForm from './components/customers/CustomerForm';
import CustomerDetail from './components/customers/CustomerDetail';
import LoginForm from './components/auth/LoginForm';

const App: React.FC = () => {
  const token = localStorage.getItem('token');
  const isLoggedIn = !!token;

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Navbar */}
        {isLoggedIn && <Navbar />}

        {/* Page Content */}
        <main className="container mx-auto px-4 py-6">
          <Routes>
            <Route path="/login" element={isLoggedIn ? <Navigate to="/customers" /> : <LoginForm />} />

            <Route
              path="/customers"
              element={isLoggedIn ? <CustomerList /> : <Navigate to="/login" />}
            />
            <Route
              path="/customers/add"
              element={isLoggedIn ? <CustomerForm /> : <Navigate to="/login" />}
            />
            <Route
              path="/customers/edit/:id"
              element={isLoggedIn ? <CustomerForm isEditing /> : <Navigate to="/login" />}
            />
            <Route
              path="/customers/:id"
              element={isLoggedIn ? <CustomerDetail /> : <Navigate to="/login" />}
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to={isLoggedIn ? "/customers" : "/login"} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

// Navbar component
const Navbar: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/customers" className="text-xl font-bold hover:text-gray-200">
          Cargo Tracking
        </Link>
        <div className="space-x-4 flex items-center">
          <Link to="/customers" className="hover:text-gray-200">
            Customers
          </Link>
          <Link to="/customers/add" className="hover:text-gray-200">
            Add Customer
          </Link>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-700 text-white font-semibold py-1 px-3 rounded"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default App;
