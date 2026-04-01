import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const Services = () => {
    const { isAuthenticated } = useContext(AuthContext);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedService, setSelectedService] = useState(null);
    const [bookingDate, setBookingDate] = useState('');
    const [bookingLoading, setBookingLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/services');
                setServices(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchServices();
    }, []);

    const handleBookClick = (service) => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        setSelectedService(service);
    };

    const confirmBooking = async (e) => {
        e.preventDefault();
        setBookingLoading(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/bookings', {
                serviceId: selectedService._id,
                date: bookingDate
            }, {
                headers: { 'x-auth-token': token }
            });
            alert('Booking Confirmed! You can track it in your dashboard.');
            setSelectedService(null);
            setBookingDate('');
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.msg || 'Booking Failed');
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h1 className="text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">Farm Services</h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">Book professional agricultural and repair services from verified providers in your area.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {services.length === 0 ? (
                        <div className="col-span-full text-center p-20 bg-white rounded-3xl shadow-sm border border-dashed border-gray-200">
                            <div className="text-6xl mb-6">🚜</div>
                            <h3 className="text-2xl font-bold text-gray-800 mb-2">No Services Found</h3>
                            <p className="text-gray-500">Check back later or try adjusting your search.</p>
                        </div>
                    ) : (
                        services.map(service => (
                            <div key={service._id} className="bg-white rounded-3xl shadow-xl border border-gray-50 overflow-hidden hover:shadow-2xl transition-all group flex flex-col">
                                <div className="p-8 flex-1 flex flex-col">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="h-12 w-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                            {service.category === 'machinery' ? '🚜' : service.category === 'repair' ? '🔧' : '🌱'}
                                        </div>
                                        <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest leading-none">
                                            {service.category}
                                        </span>
                                    </div>
                                    <h2 className="text-2xl font-black text-gray-900 mb-2">{service.title}</h2>
                                    <p className="text-gray-500 text-sm mb-8 leading-relaxed flex-1">{service.description}</p>

                                    <div className="space-y-4 mb-8">
                                        <div className="flex items-center text-sm text-gray-600">
                                            <span className="mr-3">📍</span>
                                            <span className="font-medium">{service.location}</span>
                                        </div>
                                        <div className="flex items-center text-sm text-gray-600">
                                            <span className="mr-3">👤</span>
                                            <span className="font-medium">By {service.providerId?.name || 'Local Provider'}</span>
                                            {service.providerId?.isVerified && (
                                                <span className="ml-2 text-blue-500 text-[10px] font-bold">✓ VERIFIED</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-end pt-6 border-t border-gray-50">
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Service Fee</p>
                                            <div className="flex items-baseline">
                                                <span className="text-3xl font-black text-indigo-600">${service.price}</span>
                                                <span className="text-gray-400 text-xs ml-1">/ session</span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleBookClick(service)}
                                            className="px-6 py-3 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-500/30 transform hover:-translate-y-1 active:scale-95"
                                        >
                                            Book Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Booking Modal */}
            {selectedService && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
                    <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setSelectedService(null)}></div>
                    <div className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
                        <div className="bg-indigo-600 p-8 text-white relative">
                            <h3 className="text-2xl font-black mb-1">Confirm Booking</h3>
                            <p className="text-indigo-100 text-sm opacity-80">{selectedService.title}</p>
                            <div className="absolute top-6 right-6 h-12 w-12 bg-white/10 rounded-2xl flex items-center justify-center text-2xl">🚜</div>
                        </div>
                        <form onSubmit={confirmBooking} className="p-8">
                            <div className="mb-8">
                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Preferred Service Date</label>
                                <input
                                    type="date"
                                    className="w-full bg-gray-50 border-none rounded-2xl px-5 py-4 text-gray-800 focus:ring-2 focus:ring-indigo-600 transition-all"
                                    value={bookingDate}
                                    onChange={(e) => setBookingDate(e.target.value)}
                                    required
                                    min={new Date().toISOString().split('T')[0]}
                                />
                            </div>
                            <div className="bg-indigo-50 p-6 rounded-2xl mb-8 flex justify-between items-center">
                                <span className="text-indigo-900 font-bold">Total Due</span>
                                <span className="text-2xl font-black text-indigo-600">${selectedService.price}</span>
                            </div>
                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setSelectedService(null)}
                                    className="flex-1 py-4 text-gray-500 font-black hover:text-gray-900 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={bookingLoading}
                                    className="flex-[2] py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-700 transition-all disabled:opacity-50"
                                >
                                    {bookingLoading ? 'Booking...' : 'Confirm'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Services;
