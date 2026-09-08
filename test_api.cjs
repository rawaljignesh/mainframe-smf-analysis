const http = require('http');

const req = http.request({
  hostname: 'localhost',
  port: 3000,
  path: '/api/telemetry',
  method: 'GET',
}, (res) => {
  let size = 0;
  res.on('data', (chunk) => {
    size += chunk.length;
  });
  res.on('end', () => {
    console.log("Status:", res.statusCode);
    console.log("Total bytes:", size);
  });
});

req.on('error', (e) => {
  console.error(e);
});

req.end();
