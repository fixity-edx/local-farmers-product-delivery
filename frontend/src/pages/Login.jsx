import { useState, useContext, useEffect } from 'react';
import AuthContext from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const Login = () => {
    const { login, isAuthenticated } = useContext(AuthContext);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const { email, password } = formData;

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard');
        }
    }, [isAuthenticated, navigate]);

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        login(formData);
    };

    return (
        <div className='min-h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden'>
            {/* Background decoration */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
                <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-32 left-20 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
            </div>

            <div className='card w-full max-w-md p-8 relative z-10 animate-fade-in'>
                <div className="text-center mb-8">
                    <h2 className='text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600'>
                        Welcome Back
                    </h2>
                    <p className="text-gray-500 mt-2">Sign in to access your account</p>
                </div>

                <form onSubmit={e => onSubmit(e)} className="space-y-6">
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1' htmlFor='email'>
                            Email Address
                        </label>
                        <input
                            className='input-field'
                            type='email'
                            placeholder='you@example.com'
                            name='email'
                            value={email}
                            onChange={e => onChange(e)}
                            required
                        />
                    </div>
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1' htmlFor='password'>
                            Password
                        </label>
                        <input
                            className='input-field'
                            type='password'
                            placeholder='••••••••'
                            name='password'
                            minLength='6'
                            value={password}
                            onChange={e => onChange(e)}
                            required
                        />
                    </div>

                    <button
                        className='btn-primary w-full shadow-indigo-500/20'
                        type='submit'
                    >
                        Sign In
                    </button>

                    <div className="text-center mt-4 text-sm text-gray-600">
                        Don't have an account?{' '}
                        <Link className='font-bold text-indigo-600 hover:text-indigo-800' to='/register'>
                            Create Account
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
