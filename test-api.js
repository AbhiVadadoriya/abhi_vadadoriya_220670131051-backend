const http = require('http');

const makeRequest = () => {
    const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/health',
        method: 'GET'
    };

    const req = http.request(options, (res) => {
        console.log(`Status: ${res.statusCode}`);
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
            console.log('Response:', data);
            process.exit(0);
        });
    });

    req.on('error', (error) => {
        console.error('Error:', error.message);
        process.exit(1);
    });

    req.end();
};

setTimeout(makeRequest, 2000);
