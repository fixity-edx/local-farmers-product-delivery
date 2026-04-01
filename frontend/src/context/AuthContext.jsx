import { createContext, useReducer, useEffect } from 'react';
import axios from 'axios';
import PropTypes from 'prop-types';

const AuthContext = createContext();

const authReducer = (state, action) => {
    switch (action.type) {
        case 'USER_LOADED':
            return {
                ...state,
                isAuthenticated: true,
                loading: false,
                user: action.payload,
            };
        case 'LOGIN_SUCCESS':
        case 'REGISTER_SUCCESS':
            localStorage.setItem('token', action.payload.token);
            return {
                ...state,
                ...action.payload,
                isAuthenticated: true,
                loading: false,
            };
        case 'AUTH_ERROR':
        case 'LOGIN_FAIL':
        case 'LOGOUT':
            localStorage.removeItem('token');
            return {
                ...state,
                token: null,
                isAuthenticated: false,
                loading: false,
                user: null,
            };
        default:
            return state;
    }
};

export const AuthProvider = ({ children }) => {
    const initialState = {
        token: localStorage.getItem('token'),
        isAuthenticated: null,
        loading: true,
        user: null,
    };

    const [state, dispatch] = useReducer(authReducer, initialState);

    const loadUser = async () => {
        const token = localStorage.getItem('token');
        if (token) {
            console.log('loadUser: Setting x-auth-token header');
            axios.defaults.headers.common['x-auth-token'] = token;
        } else {
            console.log('loadUser: No token found in localStorage');
            delete axios.defaults.headers.common['x-auth-token'];
        }

        try {
            const res = await axios.get('http://localhost:5000/api/auth/me');
            dispatch({ type: 'USER_LOADED', payload: res.data });
        } catch (err) {
            console.log('loadUser: Auth check failed', err.response?.status);
            dispatch({ type: 'AUTH_ERROR' });
        }
    };

    const login = async (formData) => {
        const config = {
            headers: {
                'Content-Type': 'application/json',
            },
        };
        try {
            console.log('Sending login request to http://localhost:5000/api/auth/login', formData);
            const res = await axios.post('http://localhost:5000/api/auth/login', formData, config);
            console.log('Login success:', res.data);

            // Manually set token immediately to ensure axios has it for the next request
            if (res.data.token) {
                localStorage.setItem('token', res.data.token);
                axios.defaults.headers.common['x-auth-token'] = res.data.token;
            }

            dispatch({ type: 'LOGIN_SUCCESS', payload: res.data });
            loadUser();
        } catch (err) {
            console.error('Login error:', err);
            const errorMsg = err.response && err.response.data && err.response.data.msg
                ? err.response.data.msg
                : 'Server not reachable or network error';
            dispatch({ type: 'LOGIN_FAIL', payload: errorMsg });
            alert(errorMsg); // Temporary alert to help user see the error
        }
    };

    useEffect(() => {
        loadUser();
    }, []);

    const logout = () => dispatch({ type: 'LOGOUT' });

    return (
        <AuthContext.Provider value={{ ...state, loadUser, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

AuthProvider.propTypes = {
    children: PropTypes.node.isRequired,
};

export default AuthContext;
