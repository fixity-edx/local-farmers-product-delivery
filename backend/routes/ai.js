const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

router.get('/test', (req, res) => res.send('AI active'));

// Generate product description
router.post('/generate-description', auth, async (req, res) => {
    const { productName, category, features, targetAudience } = req.body;

    if (!productName || !category) {
        return res.status(400).json({ message: 'Product name and category are required' });
    }

    try {
        const prompt = `As an expert agricultural marketer, write a compelling product description for:
        Product: ${productName}
        Category: ${category}
        Features: ${features || 'N/A'}
        Target Audience: ${targetAudience || 'Local customers looking for fresh, quality produce'}
        
        Requirements:
        - Keep it under 200 words
        - Highlight freshness and quality
        - Mention local farming benefits
        - Use persuasive, natural language
        - Include key nutritional benefits if applicable
        - Make it appealing to health-conscious customers`;

        const response = await fetch(process.env.GROK_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.GROK_API_KEY}`
            },
            body: JSON.stringify({
                messages: [
                    { role: "system", content: "You are an expert agricultural marketing copywriter who specializes in creating compelling descriptions for local farm products." },
                    { role: "user", content: prompt }
                ],
                model: process.env.GROK_MODEL,
                stream: false,
                temperature: 0.7
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Groq API Error:', data);
            return res.status(response.status).json({ message: 'Error from AI provider', error: data });
        }

        res.json({ description: data.choices[0].message.content });

    } catch (error) {
        console.error('AI Description Error:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// Suggest pricing strategy
router.post('/suggest-pricing', auth, async (req, res) => {
    const { productName, category, costs, quality, location, competition } = req.body;

    if (!productName || !category) {
        return res.status(400).json({ message: 'Product name and category are required' });
    }

    try {
        const prompt = `As an agricultural pricing expert, suggest optimal pricing strategy for:
        Product: ${productName}
        Category: ${category}
        Production Costs: ${costs || 'N/A'}
        Quality Level: ${quality || 'Standard'}
        Location: ${location || 'Local market'}
        Competition: ${competition || 'N/A'}
        
        Provide:
        1. Recommended price range
        2. Pricing strategy (premium, competitive, value)
        3. Justification for the pricing
        4. Tips for communicating value to customers
        5. Seasonal pricing considerations
        
        Keep it concise and actionable for a local farmer.`;

        const response = await fetch(process.env.GROK_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.GROK_API_KEY}`
            },
            body: JSON.stringify({
                messages: [
                    { role: "system", content: "You are an agricultural pricing expert helping local farmers optimize their pricing strategies." },
                    { role: "user", content: prompt }
                ],
                model: process.env.GROK_MODEL,
                stream: false,
                temperature: 0.5
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Groq API Error:', data);
            return res.status(response.status).json({ message: 'Error from AI provider', error: data });
        }

        res.json({ pricingAdvice: data.choices[0].message.content });

    } catch (error) {
        console.error('AI Pricing Error:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// Generate marketing text
router.post('/generate-marketing', auth, async (req, res) => {
    const { productName, category, targetMarket, marketingChannel, specialFeatures } = req.body;

    if (!productName || !category || !marketingChannel) {
        return res.status(400).json({ message: 'Product name, category, and marketing channel are required' });
    }

    try {
        let prompt = `As a digital marketing expert for local farms, create compelling marketing content for:
        Product: ${productName}
        Category: ${category}
        Target Market: ${targetMarket || 'Local health-conscious consumers'}
        Marketing Channel: ${marketingChannel} (social media, email, farmers market, etc.)
        Special Features: ${specialFeatures || 'N/A'}
        
        Create content that is:
        - Authentic and trustworthy
        - Highlights local farming benefits
        - Emphasizes freshness and quality
        - Builds customer connection
        - Appropriate for the specified channel`;

        if (marketingChannel.includes('social')) {
            prompt += '\n\nInclude relevant hashtags and emoji usage appropriate for social media.';
        }

        const response = await fetch(process.env.GROK_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.GROK_API_KEY}`
            },
            body: JSON.stringify({
                messages: [
                    { role: "system", content: "You are a digital marketing expert specializing in local farm promotion and agricultural marketing." },
                    { role: "user", content: prompt }
                ],
                model: process.env.GROK_MODEL,
                stream: false,
                temperature: 0.8
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Groq API Error:', data);
            return res.status(response.status).json({ message: 'Error from AI provider', error: data });
        }

        res.json({ marketingContent: data.choices[0].message.content });

    } catch (error) {
        console.error('AI Marketing Error:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// General chat assistant
router.post('/chat', auth, async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ message: 'Message is required' });
    }

    try {
        const response = await fetch(process.env.GROK_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.GROK_API_KEY}`
            },
            body: JSON.stringify({
                messages: [
                    { role: "system", content: "You are a helpful AI assistant for a Local Farmer's Product Directory & Sales platform. You help farmers with product descriptions, pricing strategies, marketing advice, and help customers find the best local farm products." },
                    { role: "user", content: message }
                ],
                model: process.env.GROK_MODEL,
                stream: false,
                temperature: 0.7
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Groq API Error:', data);
            return res.status(response.status).json({ message: 'Error from AI provider', error: data });
        }

        res.json({ reply: data.choices[0].message.content });

    } catch (error) {
        console.error('AI Chat Error:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
