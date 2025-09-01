// Health check for the chat API
// Run with: node test-api-health.js

const testAPIHealth = async () => {
  console.log('🏥 Testing Chat API Health...');
  
  try {
    // Test GET endpoint (health check)
    console.log('\n1. Testing GET endpoint...');
    const getResponse = await fetch('http://localhost:3000/api/chat');
    const getData = await getResponse.json();
    
    console.log('Status:', getResponse.status);
    console.log('Response:', getData);
    
    if (getResponse.ok) {
      console.log('✅ GET endpoint working');
      console.log('AI Available:', getData.features?.ai ? 'Yes' : 'No');
      console.log('Fallback Available:', getData.features?.fallback ? 'Yes' : 'No');
    } else {
      console.log('❌ GET endpoint failed');
    }
    
    // Test POST endpoint with a simple message
    console.log('\n2. Testing POST endpoint...');
    const postResponse = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: "Hello",
        conversationHistory: []
      })
    });
    
    const postData = await postResponse.json();
    console.log('Status:', postResponse.status);
    console.log('Response:', postData);
    
    if (postResponse.ok) {
      console.log('✅ POST endpoint working');
      if (postData.fallback) {
        console.log('📝 Using fallback response');
      } else {
        console.log('🤖 Using AI response');
      }
    } else {
      console.log('❌ POST endpoint failed:', postData.error);
    }
    
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    
    if (error.message.includes('fetch')) {
      console.log('\n💡 Troubleshooting tips:');
      console.log('1. Make sure the development server is running: npm run dev');
      console.log('2. Check if the server is accessible at http://localhost:3000');
      console.log('3. Verify there are no firewall or network issues');
      console.log('4. Check the terminal where npm run dev is running for errors');
    }
  }
};

// Run the health check
testAPIHealth().catch(console.error);
