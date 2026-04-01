const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
    const token = req.header('x-auth-token');

    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

const farmerAuth = (req, res, next) => {
    auth(req, res, () => {
        if (req.user.role !== 'farmer') {
            return res.status(403).json({ message: 'Farmer access required' });
        }
        next();
    });
};

const customerAuth = (req, res, next) => {
    auth(req, res, () => {
        if (req.user.role !== 'customer') {
            return res.status(403).json({ message: 'Customer access required' });
        }
        next();
    });
};

const adminAuth = (req, res, next) => {
    auth(req, res, () => {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }
        next();
    });
};

module.exports = { auth, farmerAuth, customerAuth, adminAuth };
