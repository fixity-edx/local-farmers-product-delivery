const http = require('http');

const BASE_URL = 'http://localhost:5000';

// Helper to make requests
function request(method, path, body = null, token = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (token) {
            options.headers['x-auth-token'] = token;
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                let parsed = data;
                try {
                    parsed = JSON.parse(data);
                } catch (e) {
                    // keep as string if not json
                }
                resolve({ status: res.statusCode, body: parsed });
            });
        });

        req.on('error', (e) => {
            reject(e);
        });

        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

async function runTests() {
    console.log('Starting API Tests...');
    const timestamp = Date.now();

    // 1. Health Check
    try {
        const health = await request('GET', '/');
        console.log(`1. Health Check: ${health.status} - ${health.body}`);
    } catch (e) {
        console.error('Server not reachable. Is it running?');
        process.exit(1);
    }

    // 2. Register Provider
    const providerEmail = `provider_${timestamp}@test.com`;
    const providerRes = await request('POST', '/api/auth/register', {
        name: 'Test Farmer',
        email: providerEmail,
        password: 'password123',
        role: 'farmer'
    });
    console.log(`2. Register Farmer: ${providerRes.status}`);
    const providerToken = providerRes.body.token;
    if (!providerToken) throw new Error('No provider token');

    // 3. Register Customer
    const customerEmail = `user_${timestamp}@test.com`;
    const customerRes = await request('POST', '/api/auth/register', {
        name: 'Test Customer',
        email: customerEmail,
        password: 'password123',
        role: 'customer'
    });
    console.log(`3. Register Customer: ${customerRes.status}`);
    const customerToken = customerRes.body.token;

    // 4. Login Admin (Seeded)
    const adminEmail = 'admin@example.com';
    const adminRes = await request('POST', '/api/auth/login', {
        email: adminEmail,
        password: 'securepassword'
    });
    console.log(`4. Login Admin: ${adminRes.status}`);
    if (adminRes.status !== 200) {
        console.error('Failed to login as admin. Ensure create_admin.js was run.');
    }
    const adminToken = adminRes.body.token;

    // 5. Get Me (Farmer)
    const meRes = await request('GET', '/api/auth/me', null, providerToken);
    console.log(`5. Get Me (Farmer): ${meRes.status} (${meRes.body.email})`);

    // 6. Create Product (Farmer)
    const productRes = await request('POST', '/api/products', {
        name: 'Test Apples',
        description: 'Fresh organic apples',
        category: 'fruits',
        price: 5.99,
        unit: 'kg',
        stock: 50,
        isOrganic: true,
        location: 'Test Farm'
    }, providerToken);
    if (productRes.status >= 400) console.log('Error Create Product:', JSON.stringify(productRes.body));
    console.log(`6. Create Product: ${productRes.status}`);
    const productId = productRes.body._id;

    // 6.1 Create Service (Farmer)
    const serviceRes = await request('POST', '/api/services', {
        title: 'Test Service',
        description: 'A service for testing',
        price: 100,
        category: 'Test',
        location: 'Test City'
    }, providerToken);
    if (serviceRes.status >= 400) console.log('Error Create Service:', JSON.stringify(serviceRes.body));
    console.log(`6. Create Service: ${serviceRes.status}`);
    const serviceId = serviceRes.body._id;

    // 7. Get All Services
    const allServicesRes = await request('GET', '/api/services');
    console.log(`7. Get All Services: ${allServicesRes.status} (Count: ${allServicesRes.body.length})`);

    // 8. Create Booking (Customer)
    if (serviceId) {
        const bookingRes = await request('POST', '/api/bookings', {
            serviceId: serviceId,
            date: new Date().toISOString()
        }, customerToken);
        console.log(`8. Create Booking: ${bookingRes.status}`);
        const bookingId = bookingRes.body._id;

        // 9. Get Farmer Bookings
        const provBookingsRes = await request('GET', '/api/bookings/provider-bookings', null, providerToken);
        console.log(`9. Get Farmer Bookings: ${provBookingsRes.status} (Count: ${provBookingsRes.body.length})`);

        // 10. Update Booking Status (Farmer)
        if (bookingId) {
            const updateRes = await request('PUT', `/api/bookings/${bookingId}`, {
                status: 'confirmed'
            }, providerToken);
            console.log(`10. Update Booking Status: ${updateRes.status} (${updateRes.body.status})`);
        }
    }

    // 11. Admin Get Users
    const usersRes = await request('GET', '/api/admin/users', null, adminToken);
    console.log(`11. Admin Get Users: ${usersRes.status} (Count: ${usersRes.body.length})`);

    // 12. Admin Verify Farmer (using farmer ID from meRes)
    if (meRes.body._id) {
        const verifyRes = await request('PUT', `/api/admin/verify/${meRes.body._id}`, null, adminToken);
        console.log(`12. Admin Verify Farmer: ${verifyRes.status} (Verified: ${verifyRes.body.isVerified})`);
    }

    // 13. AI Chat Bot
    console.log('Testing AI connection...');
    const aiTest = await request('GET', '/api/ai/test');
    console.log(`AI Test Route: ${aiTest.status} - ${aiTest.body}`);

    console.log('Testing AI Chat...');
    const aiRes = await request('POST', '/api/ai/chat', {
        message: 'Hello, can you help me find a plumber?'
    }, customerToken); // Using customer token
    if (aiRes.status === 200) {
        console.log(`13. AI Chat: ${aiRes.status}`);
        console.log(`   Reply: ${aiRes.body.reply.substring(0, 100)}...`);
    } else {
        console.log(`13. AI Chat Failed: ${aiRes.status}`);
        if (aiRes.body) console.log(JSON.stringify(aiRes.body));
    }

    // Done
    console.log('Tests Completed.');
}

runTests().catch(console.error);
