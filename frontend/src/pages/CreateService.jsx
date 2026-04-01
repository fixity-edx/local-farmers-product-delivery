import { useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const CreateService = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        price: '',
        location: ''
    });
    const [aiLoading, setAiLoading] = useState(false);

    const { title, description, category, price, location } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const generateDescription = async () => {
        if (!window.puter) {
            alert('Puter.js not loaded');
            return;
        }
        if (!title) {
            alert('Please enter a title first');
            return;
        }

        setAiLoading(true);
        try {
            const prompt = `Write a professional and engaging description for a service titled "${title}" in the category "${category}". Keep it under 100 words.`;
            const response = await window.puter.ai.chat(prompt, { model: 'x-ai/grok-4.1-fast' });
            setFormData(prev => ({ ...prev, description: response.message.content }));
        } catch (err) {
            console.error(err);
            alert('Failed to generate description');
        } finally {
            setAiLoading(false);
        }
    };

    const onSubmit = async e => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/services', formData);
            navigate('/dashboard');
        } catch (err) {
            console.error(err.response.data);
            alert('Failed to create service');
        }
    };

    if (user && user.role !== 'provider' && user.role !== 'admin') {
        return <div className="p-8 text-center text-red-500">Access Denied. Only Providers can create services.</div>;
    }

    return (
        <div className='container p-8 mx-auto'>
            <h2 className='mb-6 text-2xl font-bold'>Create New Service</h2>
            <form onSubmit={e => onSubmit(e)} className="max-w-lg">
                <div className='mb-4'>
                    <label className='block mb-2 text-sm font-bold text-gray-700'>Service Title</label>
                    <input
                        className='w-full px-3 py-2 leading-tight text-gray-700 border rounded shadow focus:outline-none'
                        type='text'
                        name='title'
                        value={title}
                        onChange={onChange}
                        required
                    />
                </div>
                <div className='mb-4'>
                    <label className='block mb-2 text-sm font-bold text-gray-700'>Category</label>
                    <input
                        className='w-full px-3 py-2 leading-tight text-gray-700 border rounded shadow focus:outline-none'
                        type='text'
                        name='category'
                        value={category}
                        onChange={onChange}
                        required
                    />
                </div>
                <div className='mb-4'>
                    <label className='block mb-2 text-sm font-bold text-gray-700'>Description</label>
                    <textarea
                        className='w-full px-3 py-2 leading-tight text-gray-700 border rounded shadow focus:outline-none'
                        name='description'
                        value={description}
                        onChange={onChange}
                        rows="4"
                        required
                    ></textarea>
                    <button
                        type="button"
                        onClick={generateDescription}
                        className={`mt-2 px-4 py-2 text-white bg-purple-600 rounded hover:bg-purple-700 ${aiLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        disabled={aiLoading}
                    >
                        {aiLoading ? 'Generating...' : 'Generate with AI'}
                    </button>
                </div>
                <div className='mb-4'>
                    <label className='block mb-2 text-sm font-bold text-gray-700'>Price ($)</label>
                    <input
                        className='w-full px-3 py-2 leading-tight text-gray-700 border rounded shadow focus:outline-none'
                        type='number'
                        name='price'
                        value={price}
                        onChange={onChange}
                        required
                    />
                </div>
                <div className='mb-6'>
                    <label className='block mb-2 text-sm font-bold text-gray-700'>Location</label>
                    <input
                        className='w-full px-3 py-2 leading-tight text-gray-700 border rounded shadow focus:outline-none'
                        type='text'
                        name='location'
                        value={location}
                        onChange={onChange}
                        required
                    />
                </div>
                <button
                    className='px-4 py-2 font-bold text-white bg-blue-500 rounded hover:bg-blue-700'
                    type='submit'
                >
                    Create Service
                </button>
            </form>
        </div>
    );
};

export default CreateService;
