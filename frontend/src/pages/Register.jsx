import { useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const Register = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'customer'
    });

    const [loading, setLoading] = useState(false);
    const { name, email, password, role } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            console.log("Registering...", formData);
            await axios.post('http://localhost:5000/api/auth/register', formData);
            console.log("Registration success");
            // Auto login after register
            await login({ email, password });
            navigate('/dashboard');
        } catch (err) {
            console.error("Registration error full object:", err);
            const msg = err.response?.data?.msg || err.message || 'Registration failed. Check your connection.';
            alert(`Registration Failed: ${msg}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='min-h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden'>
            {/* Background blobs */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-green-300 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
            </div>

            <div className='card w-full max-w-lg p-8 relative z-10 animate-fade-in'>
                <div className="text-center mb-8">
                    <h2 className='text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-yellow-600'>
                        Join Our Farm Community
                    </h2>
                    <p className="text-gray-500 mt-2">Connect with local farmers and fresh produce</p>
                </div>

                <form onSubmit={e => onSubmit(e)} className="space-y-5">
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1'>Name</label>
                        <input
                            className='input-field'
                            type='text'
                            placeholder='John Doe'
                            name='name'
                            value={name}
                            onChange={e => onChange(e)}
                            required
                        />
                    </div>
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1'>Email</label>
                        <input
                            className='input-field'
                            type='email'
                            placeholder='john@example.com'
                            name='email'
                            value={email}
                            onChange={e => onChange(e)}
                            required
                        />
                    </div>
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1'>Password</label>
                        <input
                            className='input-field'
                            type='password'
                            placeholder='Create a strong password'
                            name='password'
                            minLength='6'
                            value={password}
                            onChange={e => onChange(e)}
                            required
                        />
                    </div>
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1'>I want to...</label>
                        <div className="grid grid-cols-2 gap-4">
                            <label className={`cursor-pointer border rounded-xl p-4 flex flex-col items-center justify-center transition-all ${role === 'customer' ? 'border-green-500 bg-green-50 text-green-700 ring-2 ring-green-200' : 'border-gray-200 hover:bg-gray-50'}`}>
                                <input type="radio" name="role" value="customer" checked={role === 'customer'} onChange={onChange} className="sr-only" />
                                <span className="font-bold">Buy Products</span>
                                <span className="text-xs text-center mt-1">Shop local farms</span>
                            </label>
                            <label className={`cursor-pointer border rounded-xl p-4 flex flex-col items-center justify-center transition-all ${role === 'farmer' ? 'border-yellow-500 bg-yellow-50 text-yellow-700 ring-2 ring-yellow-200' : 'border-gray-200 hover:bg-gray-50'}`}>
                                <input type="radio" name="role" value="farmer" checked={role === 'farmer'} onChange={onChange} className="sr-only" />
                                <span className="font-bold">Sell Products</span>
                                <span className="text-xs text-center mt-1">Become a farmer</span>
                            </label>
                        </div>
                    </div>

                    <button className='btn-primary w-full mt-6' type='submit' disabled={loading}>
                        {loading ? 'Creating Account...' : 'Sign Up'}
                    </button>

                    <div className="text-center mt-4 text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link className='font-bold text-indigo-600 hover:text-indigo-800' to='/login'>
                            Log In
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
