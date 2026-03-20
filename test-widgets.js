// Test script to verify widget functionality
console.log('Testing widget functionality...');

// Test API endpoints
fetch('http://localhost:5000/api/orders')
  .then(response => response.json())
  .then(data => {
    console.log('Orders API working:', data.length, 'orders found');
    
    // Test dashboard API
    return fetch('http://localhost:5000/api/dashboard');
  })
  .then(response => response.json())
  .then(dashboardData => {
    console.log('Dashboard API working:', dashboardData);
  })
  .catch(error => {
    console.error('API test failed:', error);
  });
