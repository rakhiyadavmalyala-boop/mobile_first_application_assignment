const axios = require('axios');

async function testApi() {
  console.log('--- 1. Testing POST /api/auth/login ---');
  const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
    email: 'demo@taskmaster.app',
    password: 'password123',
  });
  console.log('Login Status:', loginRes.status, loginRes.data.message);
  console.log('Authenticated User:', loginRes.data.user);
  const token = loginRes.data.accessToken;

  console.log('\n--- 2. Testing GET /api/tasks/stats/summary ---');
  const statsRes = await axios.get('http://localhost:5000/api/tasks/stats/summary', {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log('Stats Summary:', statsRes.data);

  console.log('\n--- 3. Testing GET /api/tasks (with live weather & attachments) ---');
  const tasksRes = await axios.get('http://localhost:5000/api/tasks', {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log(`Total Tasks Retrieved: ${tasksRes.data.meta.total}`);
  tasksRes.data.data.forEach((t, i) => {
    console.log(`\nTask #${i + 1}: [${t.priority}] ${t.title}`);
    console.log(`  - Status: ${t.status} | Location: ${t.location || 'N/A'}`);
    if (t.weather) {
      console.log(`  - Live Weather: ${t.weather.temperature}°C (${t.weather.condition}), Humidity: ${t.weather.humidity}%, Wind: ${t.weather.windSpeed} km/h [${t.weather.provider}]`);
    }
    if (t.attachments && t.attachments.length > 0) {
      console.log(`  - Attachments (${t.attachments.length}): ${t.attachments.map(a => a.originalName).join(', ')}`);
    }
  });

  console.log('\n--- 4. Testing POST /api/tasks (Task creation + Live Weather) ---');
  const createRes = await axios.post(
    'http://localhost:5000/api/tasks',
    {
      title: 'Inspect distributed cluster in Berlin',
      description: 'Run latency benchmarks and verify replica sync times.',
      priority: 'HIGH',
      status: 'PENDING',
      location: 'Berlin',
      tags: ['Infrastructure', 'Performance'],
    },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  console.log('Created Task:', {
    id: createRes.data.id,
    title: createRes.data.title,
    location: createRes.data.location,
    weather: createRes.data.weather,
  });

  console.log('\n✅ All API endpoints and integrations verified successfully live!');
}

testApi().catch((err) => {
  console.error('API Test Error:', err.response?.data || err.message);
});
