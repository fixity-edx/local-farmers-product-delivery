import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CartContext from '../context/CartContext';
import { motion } from 'framer-motion';

const Cart = () => {
    const { items, removeFromCart, updateQuantity, cartTotal } = useContext(CartContext);
    const navigate = useNavigate();

    if (items.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <div className="text-8xl mb-6">🛒</div>
                <h2 className="text-3xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
                <p className="text-gray-600 mb-8 text-center max-w-md">
                    Looks like you haven't added any fresh farm products to your cart yet.
                </p>
                <Link to="/products" className="px-8 py-3 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:shadow-green-500/30 transition-all transform hover:-translate-y-1">
                    Explore Products
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-5xl mx-auto px-4">
                <h1 className="text-4xl font-extrabold text-gray-900 mb-8">Shopping Cart</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Items List */}
                    <div className="lg:col-span-2 space-y-4">
                        {items.map((item) => (
                            <motion.div
                                key={item.product._id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center gap-6"
                            >
                                <div className="w-24 h-24 bg-gray-100 rounded-xl flex items-center justify-center text-4xl shrink-0">
                                    {item.product.images?.[0] ? <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover rounded-xl" /> : '🥕'}
                                </div>
                                <div className="flex-1 text-center sm:text-left">
                                    <h3 className="text-xl font-bold text-gray-800">{item.product.name}</h3>
                                    <p className="text-gray-500 text-sm mb-2">{item.product.category}</p>
                                    <p className="text-green-600 font-bold">${item.product.price} / {item.product.unit}</p>
                                </div>
                                <div className="flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-xl">
                                    <button
                                        onClick={() => updateQuantity(item.product._id, Math.max(1, item.quantity - 1))}
                                        className="text-gray-500 hover:text-green-600 font-bold text-xl"
                                    >
                                        -
                                    </button>
                                    <span className="w-8 text-center font-bold">{item.quantity}</span>
                                    <button
                                        onClick={() => updateQuantity(item.product._id, Math.min(item.product.stock, item.quantity + 1))}
                                        className="text-gray-500 hover:text-green-600 font-bold text-xl"
                                    >
                                        +
                                    </button>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-bold text-gray-900">${(item.product.price * item.quantity).toFixed(2)}</p>
                                    <button
                                        onClick={() => removeFromCart(item.product._id)}
                                        className="text-red-500 text-sm hover:underline mt-1"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 sticky top-24">
                            <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Summary</h2>
                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span>${cartTotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Delivery</span>
                                    <span className="text-green-600 font-medium">Free</span>
                                </div>
                                <div className="pt-4 border-t border-gray-100 flex justify-between items-center text-2xl font-extrabold text-gray-900">
                                    <span>Total</span>
                                    <span>${cartTotal.toFixed(2)}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => navigate('/checkout')}
                                className="w-full py-4 bg-green-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-green-500/40 transition-all transform hover:-translate-y-1"
                            >
                                Checkout Now
                            </button>
                            <Link to="/products" className="block text-center mt-6 text-gray-500 hover:text-green-600 transition-colors font-medium">
                                ← Continue Shopping
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
