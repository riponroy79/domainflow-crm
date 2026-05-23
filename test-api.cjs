const fetch = require('node-fetch'); // wait node-fetch might not be installed, using http

const http = require('http');

const req = http.request({
  hostname: '127.0.0.1',
  port: 3000,
  path: '/api/tickets/t1', 
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json'
  }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('Status:', res.statusCode, 'Body:', data));
});

req.write(JSON.stringify({ status: "In Progress", id: "t1" }));
req.end();
