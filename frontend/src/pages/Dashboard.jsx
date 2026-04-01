import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const { user, loading: authLoading } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [myProducts, setMyProducts] = useState([]);
    const [farmerOrders, setFarmerOrders] = useState([]);
    const [users, setUsers] = useState([]); // For Admin
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            setLoading(true);
            try {
                // Fetch User Orders (everyone has this)
                const resOrders = await axios.get('http://localhost:5000/api/orders/my-orders', {
                    headers: { 'x-auth-token': localStorage.getItem('token') }
                });
                setOrders(resOrders.data);

                // Fetch Farmer Data
                if (user.role === 'farmer') {
                    console.log('Farmer detected, fetching products...');
                    const resProducts = await axios.get('http://localhost:5000/api/products/my-products', {
                        headers: { 'x-auth-token': localStorage.getItem('token') }
                    });
                    console.log('Fetched products:', resProducts.data);
                    setMyProducts(resProducts.data);
                    const resFarmerOrders = await axios.get('http://localhost:5000/api/orders/farmer-orders', {
                        headers: { 'x-auth-token': localStorage.getItem('token') }
                    });
                    setFarmerOrders(resFarmerOrders.data);
                    setActiveTab('manage'); // Default to manage for farmers
                }

                // Fetch Admin Data
                if (user.role === 'admin') {
                    const resUsers = await axios.get('http://localhost:5000/api/admin/users', {
                        headers: { 'x-auth-token': localStorage.getItem('token') }
                    });
                    setUsers(resUsers.data);
                    setActiveTab('admin');
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user]);

    const handleStatusUpdate = async (id, status) => {
        try {
            await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status }, {
                headers: { 'x-auth-token': localStorage.getItem('token') }
            });
            // Refresh local state
            setFarmerOrders(prev => prev.map(order => order._id === id ? { ...order, status } : order));
        } catch (err) {
            console.error(err);
            alert('Failed to update status');
        }
    };

    const handleDeleteProduct = async (id) => {
        if (!confirm("Are you sure you want to delete this product?")) return;
        try {
            await axios.delete(`http://localhost:5000/api/products/${id}`, {
                headers: { 'x-auth-token': localStorage.getItem('token') }
            });
            setMyProducts(prev => prev.filter(p => p._id !== id));
        } catch (err) {
            console.error(err);
            alert('Failed to delete product');
        }
    }

    const handleVerifyUser = async (id) => {
        try {
            const res = await axios.put(`http://localhost:5000/api/admin/verify/${id}`, {}, {
                headers: { 'x-auth-token': localStorage.getItem('token') }
            });
            setUsers(prev => prev.map(u => u._id === id ? { ...u, isVerified: res.data.isVerified } : u));
        } catch (err) {
            console.error(err);
            alert('Failed to verify user');
        }
    }

    if (authLoading || loading) return <div className="min-h-screen flex items-center justify-center text-xl font-bold text-gray-400">Loading Dashboard...</div>;

    const TabButton = ({ id, label, icon }) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-bold transition-all ${activeTab === id ? 'bg-green-600 text-white shadow-lg transform -translate-y-1' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
        >
            <span>{icon}</span>
            <span>{label}</span>
        </button>
    );

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8 flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-800">Hello, {user?.name}!</h1>
                        <p className="text-gray-500 flex items-center gap-2">
                            Role: <span className="uppercase font-bold text-green-600">{user?.role}</span>
                            {user?.role === 'farmer' && (
                                user.isVerified
                                    ? <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-bold">Verified Farmer</span>
                                    : <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs font-bold">Verification Pending</span>
                            )}
                        </p>
                    </div>
                    {user?.role === 'farmer' && (
                        <Link to="/create-product" className="px-6 py-3 bg-gradient-to-r from-green-500 to-yellow-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all">
                            + New Product
                        </Link>
                    )}
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-4 mb-8">
                    {user?.role === 'farmer' && (
                        <>
                            <TabButton id="manage" label="Incoming Orders" icon="📥" />
                            <TabButton id="products" label="My Products" icon="🥬" />
                        </>
                    )}
                    <TabButton id="overview" label="My Orders" icon="📦" />
                    {user?.role === 'admin' && <TabButton id="admin" label="User Management" icon="🛡️" />}
                </div>

                {/* Content */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        {/* ----- Farmer Orders (Incoming Orders) ----- */}
                        {activeTab === 'manage' && user?.role === 'farmer' && (
                            <div className="grid gap-6">
                                <h2 className="text-2xl font-bold text-gray-800 mb-4">Manage Orders</h2>
                                {farmerOrders.length === 0 ? (
                                    <div className="p-8 bg-white rounded-2xl text-center text-gray-400">No orders for your products yet.</div>
                                ) : (
                                    farmerOrders.map(order => (
                                        <div key={order._id} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
                                            <div className="flex flex-col md:flex-row justify-between items-start mb-4">
                                                <div>
                                                    <h3 className="font-bold text-lg text-green-900">Order #{order._id.slice(-8)}</h3>
                                                    <p className="text-gray-600">Customer: <span className="font-semibold">{order.customerId?.name}</span> ({order.customerId?.email})</p>
                                                    <p className="text-gray-500 text-sm">Delivery Date: {new Date(order.deliveryDate).toLocaleDateString()}</p>
                                                    <p className="text-gray-500 text-sm">Delivery Address: {order.deliveryAddress}</p>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <span className={`px-3 py-1 rounded-full text-sm font-bold capitalize ${order.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                                                        order.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                                        }`}>
                                                        {order.status}
                                                    </span>
                                                    <span className="font-bold text-green-600">${order.totalAmount.toFixed(2)}</span>
                                                </div>
                                            </div>

                                            <div className="mb-4">
                                                <h4 className="font-medium text-gray-900 mb-2">Items:</h4>
                                                <div className="space-y-2">
                                                    {order.items.map((item, index) => (
                                                        <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                                                            <div>
                                                                <p className="font-medium">{item.productId?.name || 'Product'}</p>
                                                                <p className="text-sm text-gray-500">
                                                                    {item.quantity} {item.unit} × ${item.price}
                                                                </p>
                                                            </div>
                                                            <p className="font-medium">${(item.quantity * item.price).toFixed(2)}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {order.status === 'pending' && (
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleStatusUpdate(order._id, 'confirmed')} className="px-4 py-2 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 shadow-md">Accept Order</button>
                                                    <button onClick={() => handleStatusUpdate(order._id, 'cancelled')} className="px-4 py-2 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 shadow-md">Cancel Order</button>
                                                </div>
                                            )}

                                            {order.status === 'confirmed' && (
                                                <button onClick={() => handleStatusUpdate(order._id, 'preparing')} className="px-4 py-2 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 shadow-md">Start Preparing</button>
                                            )}

                                            {order.status === 'preparing' && (
                                                <button onClick={() => handleStatusUpdate(order._id, 'shipped')} className="px-4 py-2 bg-indigo-500 text-white font-bold rounded-lg hover:bg-indigo-600 shadow-md">Mark as Shipped</button>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {/* ----- My Orders (As a customer) ----- */}
                        {activeTab === 'overview' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {orders.length === 0 ? (
                                    <div className="col-span-full p-8 bg-white rounded-2xl text-center text-gray-400">You haven't placed any orders yet.</div>
                                ) : (
                                    orders.map(order => (
                                        <div key={order._id} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all">
                                            <div className="flex justify-between items-start mb-4">
                                                <h3 className="font-bold text-xl text-gray-800">Order #{order._id.slice(-8)}</h3>
                                                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${order.status === 'delivered' ? 'bg-green-100 text-green-600' :
                                                    order.status === 'cancelled' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'
                                                    }`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <div className="mb-4">
                                                <div className="space-y-2">
                                                    {order.items.slice(0, 2).map((item, index) => (
                                                        <div key={index} className="text-sm">
                                                            <p className="font-medium">{item.productId?.name || 'Product'}</p>
                                                            <p className="text-gray-500">{item.quantity} {item.unit}</p>
                                                        </div>
                                                    ))}
                                                    {order.items.length > 2 && (
                                                        <p className="text-sm text-gray-500">+{order.items.length - 2} more items</p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex justify-between items-center text-sm text-gray-500 mt-4 pt-4 border-t border-gray-100">
                                                <span>📅 {new Date(order.deliveryDate).toLocaleDateString()}</span>
                                                <span className="font-bold text-green-600">${order.totalAmount.toFixed(2)}</span>
                                            </div>
                                            <Link
                                                to={`/track/${order._id}`}
                                                className="w-full mt-3 text-center bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition-colors text-sm"
                                            >
                                                Track Order
                                            </Link>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {/* ----- My Products (Farmer) ----- */}
                        {activeTab === 'products' && user?.role === 'farmer' && (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <h2 className="text-2xl font-bold text-gray-800">My Listed Products</h2>
                                    <Link to="/create-product" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm transition-colors">
                                        + Add New Product
                                    </Link>
                                </div>
                                {myProducts.length === 0 ? (
                                    <div className="bg-white p-12 rounded-2xl shadow-sm border border-dashed border-gray-300 text-center">
                                        <div className="text-5xl mb-4">🌱</div>
                                        <p className="text-gray-500 mb-6">You haven't listed any products yet.</p>
                                        <Link to="/create-product" className="text-green-600 font-bold hover:underline">
                                            Start selling your fresh produce today!
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {myProducts.map(product => (
                                            <div key={product._id} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 relative overflow-hidden group">
                                                <div className="flex justify-between items-start mb-4">
                                                    <h3 className="font-bold text-xl text-gray-800">{product.name}</h3>
                                                    {product.isOrganic && (
                                                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Organic</span>
                                                    )}
                                                </div>
                                                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>
                                                <div className="flex justify-between items-center mb-4">
                                                    <span className="font-bold text-green-600">${product.price}</span>
                                                    <span className="text-sm text-gray-500">/{product.unit}</span>
                                                </div>
                                                <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
                                                    <span>📦 {product.stock} {product.unit} in stock</span>
                                                    <span>⭐ {product.rating}</span>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Link
                                                        to={`/product/${product._id}`}
                                                        className="flex-1 text-center bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition-colors text-sm"
                                                    >
                                                        View
                                                    </Link>
                                                    <button onClick={() => handleDeleteProduct(product._id)} className="text-red-500 hover:text-red-700 font-bold text-sm">Delete</button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ----- Admin Panel ----- */}
                        {activeTab === 'admin' && user?.role === 'admin' && (
                            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-50 border-b border-gray-100">
                                        <tr>
                                            <th className="p-4 font-bold text-gray-600">Name</th>
                                            <th className="p-4 font-bold text-gray-600">Email</th>
                                            <th className="p-4 font-bold text-gray-600">Role</th>
                                            <th className="p-4 font-bold text-gray-600">Status</th>
                                            <th className="p-4 font-bold text-gray-600">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(u => (
                                            <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50">
                                                <td className="p-4">{u.name}</td>
                                                <td className="p-4 text-gray-500">{u.email}</td>
                                                <td className="p-4"><span className="uppercase text-xs font-bold bg-gray-100 px-2 py-1 rounded">{u.role}</span></td>
                                                <td className="p-4">
                                                    {u.isVerified ? <span className="text-green-600 font-bold">Verified</span> : <span className="text-yellow-600">Pending</span>}
                                                </td>
                                                <td className="p-4">
                                                    {u.role === 'farmer' && (
                                                        <button
                                                            onClick={() => handleVerifyUser(u._id)}
                                                            className={`px-3 py-1 rounded text-sm font-bold text-white ${u.isVerified ? 'bg-orange-400 hover:bg-orange-500' : 'bg-green-500 hover:bg-green-600'}`}
                                                        >
                                                            {u.isVerified ? 'Revoke' : 'Approve'}
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default Dashboard;
