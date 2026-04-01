import { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ServiceList = () => {
    const { user } = useContext(AuthContext);
    const [services, setServices] = useState([]);
    const [bookingDate, setBookingDate] = useState('');
    const [selectedService, setSelectedService] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchServices = async () => {
            const res = await axios.get('http://localhost:5000/api/services');
            setServices(res.data);
        };
        fetchServices();
    }, []);

    const handleBookClick = (service) => {
        if (!user) {
            navigate('/login');
            return;
        }
        setSelectedService(service);
    };

    const confirmBooking = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/bookings', {
                serviceId: selectedService._id,
                date: bookingDate
            });
            alert('Booking Confirmed!');
            setSelectedService(null);
            setBookingDate('');
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            alert('Booking Failed');
        }
    };

    return (
        <div className="container mx-auto p-8">
            <h2 className="text-3xl font-bold mb-8 text-center">Available Services</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {services.map(service => (
                    <div key={service._id} className="bg-white rounded-lg shadow-lg overflow-hidden transition-transform transform hover:scale-105">
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="text-xl font-bold">{service.title}</h3>
                                <div className="flex flex-col items-end">
                                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full uppercase font-semibold mb-1">
                                        {service.category}
                                    </span>
                                    {service.providerId?.isVerified && (
                                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-bold flex items-center">
                                            ✓ Verified
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="mb-2 text-xs text-gray-500">
                                Provided by: <span className="font-semibold">{service.providerId?.name}</span>
                            </div>
                            <p className="text-gray-600 mb-4">{service.description}</p>
                            <div className="flex justify-between items-center mt-4">
                                <span className="text-2xl font-bold text-gray-800">${service.price}</span>
                                <button
                                    onClick={() => handleBookClick(service)}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                                >
                                    Book Now
                                </button>
                            </div>
                            <div className="mt-2 text-sm text-gray-500">
                                <i className="fas fa-map-marker-alt mr-1"></i> {service.location}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {selectedService && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full">
                        <h3 className="text-2xl font-bold mb-4">Book {selectedService.title}</h3>
                        <form onSubmit={confirmBooking}>
                            <div className="mb-4">
                                <label className="block text-gray-700 font-bold mb-2">Select Date</label>
                                <input
                                    type="date"
                                    className="w-full border rounded px-3 py-2"
                                    value={bookingDate}
                                    onChange={(e) => setBookingDate(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="flex justify-end space-x-4">
                                <button
                                    type="button"
                                    onClick={() => setSelectedService(null)}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                                >
                                    Confirm Booking
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ServiceList;
