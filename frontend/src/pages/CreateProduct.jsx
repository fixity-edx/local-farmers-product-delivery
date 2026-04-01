import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const CreateProduct = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'vegetables',
    price: '',
    unit: 'kg',
    stock: '',
    isOrganic: false,
    isSeasonal: false,
    location: '',
    images: []
  });
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const categories = ['vegetables', 'fruits', 'dairy', 'grains', 'herbs', 'honey', 'eggs', 'meat', 'other'];
  const units = ['kg', 'g', 'lb', 'oz', 'piece', 'dozen', 'liter', 'ml'];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const generateDescription = async () => {
    if (!formData.name || !formData.category) {
      alert('Please enter product name and select category first');
      return;
    }

    setAiLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/ai/generate-description', {
        productName: formData.name,
        category: formData.category,
        features: `${formData.isOrganic ? 'Organic' : ''} ${formData.isSeasonal ? 'Seasonal' : ''}`,
        targetAudience: 'Local customers looking for fresh, quality produce'
      }, {
        headers: { 'x-auth-token': token }
      });

      setFormData(prev => ({
        ...prev,
        description: response.data.description
      }));
    } catch (error) {
      console.error('Error generating description:', error);
      alert('Error generating description');
    } finally {
      setAiLoading(false);
    }
  };

  const suggestPricing = async () => {
    if (!formData.name || !formData.category) {
      alert('Please enter product name and select category first');
      return;
    }

    setAiLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/ai/suggest-pricing', {
        productName: formData.name,
        category: formData.category,
        quality: formData.isOrganic ? 'Premium Organic' : 'Standard',
        location: formData.location || 'Local market'
      }, {
        headers: { 'x-auth-token': token }
      });

      alert(`Pricing Suggestion:\n\n${response.data.pricingAdvice}`);
    } catch (error) {
      console.error('Error getting pricing suggestion:', error);
      alert('Error getting pricing suggestion');
    } finally {
      setAiLoading(false);
    }
  };

  const generateMarketing = async () => {
    if (!formData.name || !formData.category) {
      alert('Please enter product name and select category first');
      return;
    }

    setAiLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/ai/generate-marketing', {
        productName: formData.name,
        category: formData.category,
        targetMarket: 'Local health-conscious consumers',
        marketingChannel: 'social media',
        specialFeatures: `${formData.isOrganic ? 'Organic' : ''} ${formData.isSeasonal ? 'Seasonal' : ''} Locally grown`
      }, {
        headers: { 'x-auth-token': token }
      });

      alert(`Marketing Content:\n\n${response.data.marketingContent}`);
    } catch (error) {
      console.error('Error generating marketing content:', error);
      alert('Error generating marketing content');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/products', formData, {
        headers: { 'x-auth-token': token }
      });

      alert('Product created successfully!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error creating product:', error);
      alert(error.response?.data?.message || 'Error creating product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Add New Product</h1>

          {/* AI Assistant Section */}
          <div className="mb-8 p-6 bg-indigo-50 rounded-lg border border-indigo-200">
            <h2 className="text-lg font-semibold text-indigo-900 mb-4">🤖 AI Assistant</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={generateDescription}
                disabled={aiLoading}
                className="bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {aiLoading ? 'Generating...' : 'Generate Description'}
              </button>
              <button
                onClick={suggestPricing}
                disabled={aiLoading}
                className="bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {aiLoading ? 'Analyzing...' : 'Price Suggestion'}
              </button>
              <button
                onClick={generateMarketing}
                disabled={aiLoading}
                className="bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {aiLoading ? 'Creating...' : 'Marketing Text'}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Fresh Tomatoes"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Describe your product, its quality, taste, and benefits..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price ($) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  step="0.01"
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="5.99"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Unit *
                </label>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {units.map(unit => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stock Quantity *
                </label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="100"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., California, USA"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isOrganic"
                  checked={formData.isOrganic}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label className="ml-2 text-sm font-medium text-gray-700">
                  Organic Product
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isSeasonal"
                  checked={formData.isSeasonal}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label className="ml-2 text-sm font-medium text-gray-700">
                  Seasonal Product
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateProduct;
