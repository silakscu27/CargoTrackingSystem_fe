import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CustomerList from './components/customers/CustomerList';
import CustomerForm from './components/customers/CustomerForm';
import CustomerDetail from './components/customers/CustomerDetail';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <Routes>
          <Route path="/" element={
            <div className="bg-green-500 text-white p-8 text-center min-h-screen">
              <h1 className="text-4xl font-bold mb-4">Cargo Tracking System</h1>
              <p className="text-xl">Manage your shipments and customers efficiently</p>
              <div className="mt-8">
                <a 
                  href="/customers" 
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mr-4 inline-block"
                >
                  Manage Customers
                </a>
              </div>
            </div>
          } />
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/customers/add" element={<CustomerForm />} />
          <Route path="/customers/:id" element={<CustomerDetail />} />
          <Route path="/customers/edit/:id" element={<CustomerForm isEditing={true} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;