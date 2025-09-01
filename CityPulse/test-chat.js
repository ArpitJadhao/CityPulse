// Simple test script for the chat API
// Run with: node test-chat.js

const testChatAPI = async () => {
  const testMessage = "How do credits work?";
  
  try {
    console.log('Testing chat API...');
    console.log('Message:', testMessage);
    
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: testMessage,
        conversationHistory: []
      })
    });
    
    const data = await response.json();
    
    console.log('Status:', response.status);
    console.log('Response:', data);
    
    if (response.ok) {
      console.log('✅ Chat API test successful!');
      if (data.fallback) {
        console.log('📝 Using fallback response (AI unavailable)');
      } else {
        console.log('🤖 Using AI response');
      }
    } else {
      console.log('❌ Chat API test failed:', data.error);
    }
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
    
    if (error.message.includes('fetch')) {
      console.log('💡 Make sure the development server is running (npm run dev)');
    }
  }
};

// Run the test
testChatAPI();
