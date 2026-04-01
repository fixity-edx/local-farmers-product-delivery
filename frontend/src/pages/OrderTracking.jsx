import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const OrderTracking = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [statusTimeline, setStatusTimeline] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderTracking();
  }, [id]);

  const fetchOrderTracking = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/orders/${id}/track`);
      setOrder(response.data.order);
      setStatusTimeline(response.data.statusTimeline);
    } catch (error) {
      console.error('Error fetching order tracking:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: '⏳',
      confirmed: '✅',
      preparing: '👨‍🍳',
      shipped: '🚚',
      delivered: '📦',
      cancelled: '❌'
    };
    return icons[status] || '📋';
  };

  const getStatusColor = (status, completed) => {
    if (status === 'cancelled') return 'bg-red-100 text-red-800 border-red-200';
    if (completed) return 'bg-green-100 text-green-800 border-green-200';
    return 'bg-gray-100 text-gray-600 border-gray-200';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tracking information...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Order not found</h2>
          <p className="text-gray-600">Please check your order number and try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Tracking</h1>
              <p className="text-gray-600">Order #{order._id.slice(-8)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Placed on</p>
              <p className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Tracking Timeline */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Delivery Status</h2>
          
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-300"></div>
            
            <div className="space-y-6">
              {statusTimeline.map((step, index) => (
                <div key={step.status} className="relative flex items-start">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 z-10 ${
                    step.completed 
                      ? 'bg-green-500 border-green-500 text-white' 
                      : 'bg-white border-gray-300 text-gray-400'
                  }`}>
                    {getStatusIcon(step.status)}
                  </div>
                  
                  <div className="ml-6 flex-1">
                    <div className={`p-4 rounded-lg border ${getStatusColor(step.status, step.completed)}`}>
                      <h3 className="font-medium capitalize">
                        {step.status.replace('_', ' ')}
                      </h3>
                      <p className="text-sm mt-1">
                        {step.date && new Date(step.date).toLocaleDateString()}
                      </p>
                      {step.trackingNumber && (
                        <p className="text-sm mt-2">
                          <span className="font-medium">Tracking Number:</span> {step.trackingNumber}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Details</h2>
          
          <div className="space-y-4">
            {order.items.map((item, index) => (
              <div key={index} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                <div className="flex items-center space-x-4">
                  {item.productId?.images?.length > 0 ? (
                    <img
                      src={item.productId.images[0]}
                      alt={item.productId.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                      🥕
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-gray-900">{item.productId?.name || 'Product'}</p>
                    <p className="text-sm text-gray-500">
                      {item.quantity} {item.unit || 'unit'} × ${item.price}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">
                    ${(item.quantity * item.price).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Information */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Delivery Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Delivery Address</h3>
              <p className="text-gray-600">{order.deliveryAddress}</p>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Expected Delivery</h3>
              <p className="text-gray-600">
                {new Date(order.deliveryDate).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </div>

          {order.notes && (
            <div className="mt-6">
              <h3 className="font-medium text-gray-900 mb-2">Order Notes</h3>
              <p className="text-gray-600 bg-gray-50 p-3 rounded-md">{order.notes}</p>
            </div>
          )}
        </div>

        {/* Payment Summary */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Summary</h2>
          
          <div className="space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>${order.totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span>$0.00</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Tax</span>
              <span>$0.00</span>
            </div>
            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>${order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Payment Status</span>
              <span className="capitalize">{order.paymentStatus}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
