import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Login from './pages/Login';
import Register from './pages/Register';
import CreateProduct from './pages/CreateProduct';
import Dashboard from './pages/Dashboard';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Orders from './pages/Orders';
import OrderTracking from './pages/OrderTracking';
import Promotions from './pages/Promotions';
import Services from './pages/Services';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';

import Navbar from './components/Navbar';
import ChatAssistant from './components/ChatAssistant';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
            <Navbar />

            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/create-product" element={<CreateProduct />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/products" element={<ProductList />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/track/:id" element={<OrderTracking />} />
              <Route path="/promotions" element={<Promotions />} />
              <Route path="/services" element={<Services />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/" element={
                <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-4 text-center">
                  <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                    <div className="absolute top-[20%] left-[10%] w-[30rem] h-[30rem] bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
                    <div className="absolute top-[20%] right-[10%] w-[30rem] h-[30rem] bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
                  </div>

                  <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                      Discover fresh <span className="text-green-600">local farm</span> products
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-2xl mx-auto">
                      Connect directly with local farmers. From fresh vegetables to artisanal dairy, get the best produce from your community.
                    </p>
                    <div className="flex flex-col md:flex-row gap-4 justify-center">
                      <Link to="/products" className="px-8 py-4 bg-green-600 text-white text-lg font-bold rounded-xl shadow-lg hover:shadow-green-500/30 hover:-translate-y-1 transition-all">
                        Browse Products
                      </Link>
                      <Link to="/register" className="px-8 py-4 bg-white text-gray-800 text-lg font-bold rounded-xl shadow-md border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all">
                        Become a Farmer
                      </Link>
                    </div>
                  </div>

                  {/* Features Section */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20 relative z-10 max-w-6xl mx-auto px-4">
                    <div className="p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
                      <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600 mb-4 text-2xl">🥬</div>
                      <h3 className="text-xl font-bold mb-2">Fresh Produce</h3>
                      <p className="text-gray-600">Get farm-fresh products directly from local growers in your area.</p>
                    </div>
                    <div className="p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
                      <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center text-yellow-600 mb-4 text-2xl">🌾</div>
                      <h3 className="text-xl font-bold mb-2">Verified Farmers</h3>
                      <p className="text-gray-600">All our farmers are verified to ensure quality and authentic products.</p>
                    </div>
                    <div className="p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-4 text-2xl">🚚</div>
                      <h3 className="text-xl font-bold mb-2">Easy Delivery</h3>
                      <p className="text-gray-600">Track your orders and get fresh produce delivered right to your door.</p>
                    </div>
                  </div>

                  {/* Additional Features */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8 relative z-10 max-w-6xl mx-auto px-4">
                    <div className="p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
                      <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 mb-4 text-2xl">🤖</div>
                      <h3 className="text-xl font-bold mb-2">AI-Powered</h3>
                      <p className="text-gray-600">Get AI assistance for pricing, descriptions, and marketing strategies.</p>
                    </div>
                    <div className="p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
                      <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600 mb-4 text-2xl">🎫</div>
                      <h3 className="text-xl font-bold mb-2">Special Offers</h3>
                      <p className="text-gray-600">Enjoy promotions and discounts from your favorite local farmers.</p>
                    </div>
                    <div className="p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
                      <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 mb-4 text-2xl">⭐</div>
                      <h3 className="text-xl font-bold mb-2">Customer Reviews</h3>
                      <p className="text-gray-600">Read and share reviews to help build trust in the community.</p>
                    </div>
                  </div>
                </div>
              } />
            </Routes>
            <ChatAssistant />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
