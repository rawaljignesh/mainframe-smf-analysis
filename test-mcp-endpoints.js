const http = require('http');

function test(path, method = 'GET') {
  return new Promise((resolve) => {
    const req = http.request({
      host: '192.168.169.2',
      port: 8088,
      path: path,
      method: method,
      headers: { 'Accept': 'text/event-stream' }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(`${method} ${path} -> ${res.statusCode}`);
        if (data) console.log(data.slice(0, 100));
        resolve();
      });
    });
    req.on('error', (e) => {
      console.log(`${method} ${path} -> Error: ${e.message}`);
      resolve();
    });
    req.end();
  });
}

async function run() {
  await test('/mcp/');
  await test('/mcp/sse');
  await test('/sse');
  await test('/mcp');
  await test('/mcp/messages', 'POST');
}
run();
