// ⚠️ SECURITY REVIEW: Secure API Integration Example

// ❌ NEVER DO THIS - Hardcoded API Key (Security Risk)
// const API_KEY = 'sk-abc123xyz789'; // EXPOSED IN CLIENT CODE!

// ✅ SECURE APPROACH 1: Environment Variables (Backend)
// Store in .env file (never commit to git)
const API_KEY = process.env.API_KEY;

// ✅ SECURE APPROACH 2: Proxy Through Backend
async function callAPISecurely(endpoint, data) {
    try {
        // Call your backend endpoint that has the API key
        const response = await fetch('/api/proxy', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                endpoint: endpoint,
                data: data
            })
        });
        
        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        throw error;
    }
}

// ✅ SECURE APPROACH 3: Use Public Keys Only (for services like Supabase)
const supabaseUrl = 'https://your-project.supabase.co';
const supabaseAnonKey = 'eyJ...' // This is a PUBLIC anon key, safe for frontend
// Supabase uses Row Level Security (RLS) for actual protection

// Backend API Route Example (Node.js/Express)
// This keeps your API key on the server only
/*
app.post('/api/proxy', async (req, res) => {
    const { endpoint, data } = req.body;
    
    // API key stored in environment variable on server
    const API_KEY = process.env.SECURE_API_KEY;
    
    try {
        const response = await fetch(`https://api.example.com/${endpoint}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'API call failed' });
    }
});
*/

// Example .env file (create this, add to .gitignore)
/*
SECURE_API_KEY=your-actual-api-key-here
DATABASE_URL=your-database-connection-string
JWT_SECRET=your-jwt-secret
*/

// Security Checklist for API Integration:
// ✅ Never expose private API keys in frontend code
// ✅ Use environment variables for sensitive data
// ✅ Proxy API calls through your backend
// ✅ Implement rate limiting on your proxy endpoint
// ✅ Validate and sanitize all inputs
// ✅ Use HTTPS for all API communications
// ✅ Implement proper CORS policies
// ✅ Add authentication to your proxy endpoints
// ✅ Log API usage for monitoring
// ✅ Rotate API keys regularly

export { callAPISecurely };