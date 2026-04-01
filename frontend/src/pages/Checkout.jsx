import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import CartContext from '../context/CartContext';
import AuthContext from '../context/AuthContext';

const Checkout = () => {
    const { items, cartTotal, clearCart } = useContext(CartContext);
    const { isAuthenticated, user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        deliveryAddress: '',
        deliveryDate: '',
        phone: ''
    });

    if (!isAuthenticated) {
        navigate('/login');
        return null;
    }

    if (items.length === 0) {
        navigate('/cart');
        return null;
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const orderData = {
                items: items.map(item => ({
                    productId: item.product._id,
                    farmerId: item.product.farmerId._id || item.product.farmerId,
                    quantity: item.quantity,
                    price: item.product.price,
                    unit: item.product.unit
                })),
                totalAmount: cartTotal,
                deliveryAddress: formData.deliveryAddress,
                deliveryDate: formData.deliveryDate,
                phone: formData.phone
            };

            await axios.post('http://localhost:5000/api/orders', orderData, {
                headers: { 'x-auth-token': token }
            });

            clearCart();
            alert('Order placed successfully! Redirecting to your orders...');
            navigate('/dashboard');
        } catch (err) {
            console.error('Checkout error:', err);
            alert(err.response?.data?.message || 'Failed to place order');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">Checkout</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Delivery Info Form */}
                    <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Delivery Details</h2>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Address</label>
                                <textarea
                                    name="deliveryAddress"
                                    required
                                    value={formData.deliveryAddress}
                                    onChange={handleChange}
                                    placeholder="House No, Street, Landmark, City, Pincode"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none h-32"
                                />
                            </div>
                            <div className="grid grid-cols-1 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Requested Delivery Date</label>
                                    <input
                                        type="date"
                                        name="deliveryDate"
                                        required
                                        value={formData.deliveryDate}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        required
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="+1 234 567 890"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-green-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-green-500/40 transition-all transform hover:-translate-y-1 disabled:bg-gray-400"
                            >
                                {loading ? 'Processing...' : `Confirm Order - $${cartTotal.toFixed(2)}`}
                            </button>
                        </form>
                    </div>

                    {/* Order Review */}
                    <div className="space-y-6">
                        <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                            <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Review</h2>
                            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                                {items.map((item) => (
                                    <div key={item.product._id} className="flex justify-between items-center py-2 border-b border-gray-50">
                                        <div>
                                            <p className="font-bold text-gray-800">{item.product.name}</p>
                                            <p className="text-sm text-gray-500">{item.quantity} {item.product.unit} × ${item.product.price}</p>
                                        </div>
                                        <p className="font-bold text-gray-900">${(item.product.price * item.quantity).toFixed(2)}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <div className="flex justify-between items-center text-xl font-extrabold text-gray-900">
                                    <span>Total Amount</span>
                                    <span>${cartTotal.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-green-50 p-6 rounded-2xl border border-green-100 italic text-green-800 text-sm">
                            Real farmers will prepare your fresh order after confirmation. Currently we support Cash on Delivery.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
