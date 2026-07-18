const http = require('http');

const data = JSON.stringify({
  schedule: '{"days":[1,2,3,4,5],"startTime":"09:00","endTime":"17:00","slotDuration":30}'
});

const options = {
  hostname: 'localhost',
  port: 3001,
  path: '/auth/profile',
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, res => {
  console.log(`statusCode: ${res.statusCode}`);
  let responseBody = '';
  res.on('data', chunk => {
    responseBody += chunk;
  });
  res.on('end', () => {
    console.log('Response:', responseBody);
  });
});

req.on('error', error => {
  console.error(error);
});

req.write(data);
req.end();
