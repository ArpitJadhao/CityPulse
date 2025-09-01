// Debug script for the chat API
// Run with: node debug-chat.js

const testChatAPI = async () => {
  const testMessages = [
    "How do credits work?",
    "What is CityPulse?",
    "How to report a pothole?",
    "Tell me about the voting system"
  ];
  
  for (const testMessage of testMessages) {
    console.log('\n' + '='.repeat(50));
    console.log('Testing message:', testMessage);
    console.log('='.repeat(50));
    
    try {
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
      
      console.log('Status:', response.status);
      console.log('Status Text:', response.statusText);
      
      const data = await response.json();
      console.log('Response:', JSON.stringify(data, null, 2));
      
      if (response.ok) {
        console.log('✅ Success!');
        if (data.fallback) {
          console.log('📝 Using fallback response');
        } else {
          console.log('🤖 Using AI response');
        }
      } else {
        console.log('❌ Failed:', data.error);
      }
      
    } catch (error) {
      console.error('❌ Test failed with error:', error.message);
      
      if (error.message.includes('fetch')) {
        console.log('💡 Make sure the development server is running (npm run dev)');
        console.log('💡 Check if the server is accessible at http://localhost:3000');
      }
    }
    
    // Wait a bit between requests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
};

// Run the debug test
console.log('🚀 Starting Chat API Debug Test...');
console.log('Make sure the development server is running first!');
testChatAPI().catch(console.error);
