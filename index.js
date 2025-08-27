#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { createServer } from 'http';
import { parse } from 'url';

// Environment variables
const RELEVANCE_AUTH_TOKEN = process.env.RELEVANCE_AUTH_TOKEN;
const RELEVANCE_REGION = process.env.RELEVANCE_REGION || 'd7b62b';
const PORT = process.env.PORT || 3000;

// Dynamic agent ID loading - INFINITELY SCALABLE!
const getAllAgentIds = () => {
  const agentIds = [];
  let index = 1;
  
  // Load AGENT_ID_1, AGENT_ID_2, AGENT_ID_3, etc.
  while (process.env[`AGENT_ID_${index}`]) {
    agentIds.push(process.env[`AGENT_ID_${index}`]);
    index++;
  }
  
  console.log(`Agents: Loaded ${agentIds.length} agent IDs dynamically:`, agentIds);
  return agentIds;
};

const agentIds = getAllAgentIds();

if (!RELEVANCE_AUTH_TOKEN) {
  console.error('RELEVANCE_AUTH_TOKEN environment variable is required');
  process.exit(1);
}

if (agentIds.length === 0) {
  console.error('No AGENT_ID_* environment variables found');
  process.exit(1);
}

// Parse agent descriptions for intelligent naming
const AGENT_DESCRIPTIONS = process.env.AGENT_DESCRIPTIONS || '';
const agentDescriptions = {};
if (AGENT_DESCRIPTIONS) {
  AGENT_DESCRIPTIONS.split(',').forEach(desc => {
    const [agentId, description] = desc.split(':');
    if (agentId && description) {
      agentDescriptions[agentId.trim()] = description.trim();
    }
  });
}

console.log(`Starting Relevance AI Agents MCP Server`);
console.log(`Region: ${RELEVANCE_REGION}`);
console.log(`Agents: ${agentIds.length} agents loaded`);
console.log(`Port: ${PORT}`);

// Create agents list for MCP with intelligent naming
const createAgentsList = () => {
  return agentIds.map(agentId => {
    const shortId = agentId.slice(0, 8);
    const description = agentDescriptions[agentId] || `Relevance AI Agent ${shortId}`;
    
    // Create a clean, descriptive name from the description
    const agentName = agentDescriptions[agentId] 
      ? agentDescriptions[agentId]
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')  // Replace non-alphanumeric with underscore
          .replace(/^_+|_+$/g, '')       // Remove leading/trailing underscores
          .slice(0, 50)                  // Limit length
      : `agent_${shortId}`;
    
    return {
      name: agentName,
      description: description,
      inputSchema: {
        type: 'object',
        properties: {
          message: {
            type: 'string',
            description: 'Message or request to send to the agent',
          },
          thread_id: {
            type: 'string',
            description: 'Optional thread ID to continue a conversation',
          },
          additional_context: {
            type: 'string',
            description: 'Optional additional context or parameters',
          }
        },
        required: ['message'],
      },
    };
  });
};

// Call Relevance Agent API - USING THE CORRECT ENDPOINT!
async function callRelevanceAgent(agentId, message, threadId = null, additionalContext = '') {
  // Use the proper agents/trigger endpoint
  const url = `https://api-${RELEVANCE_REGION}.stack.tryrelevance.com/latest/agents/trigger`;
  
  const payload = {
    message: {
      role: "user",
      content: message
    },
    agent_id: agentId
  };
  
  // Add thread_id if continuing a conversation
  if (threadId) {
    payload.thread_id = threadId;
  }
  
  // Add additional context if provided
  if (additionalContext) {
    payload.additional_context = additionalContext;
  }

  console.log(`Agent Call: ${agentId} via ${url}`);
  console.log(`Message: ${message}`);
  if (threadId) console.log(`Thread: ${threadId}`);
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': RELEVANCE_AUTH_TOKEN,  // No "Bearer" prefix needed
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Agent API Error: ${response.status} - ${errorText}`);
    throw new Error(`Relevance Agent error: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  console.log(`Agent Success: ${agentId} responded`);
  
  return result;
}

// Agent execution handler
async function handleAgentCall(agentName, args) {
  let fullAgentId = null;
  
  // Find agent by description-based name
  for (const [agentId, description] of Object.entries(agentDescriptions)) {
    const descriptionName = description
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 50);
    if (agentName === descriptionName) {
      fullAgentId = agentId;
      break;
    }
  }
  
  // Fallback to old naming scheme
  if (!fullAgentId) {
    const agentId = agentName.replace('agent_', '');
    fullAgentId = agentIds.find(id => id.startsWith(agentId));
  }
  
  if (!fullAgentId) {
    throw new Error(`Agent ${agentName} not found in configured agents`);
  }

  console.log(`Executing agent: ${fullAgentId}`);
  console.log(`Message: ${args.message}`);

  try {
    const result = await callRelevanceAgent(
      fullAgentId, 
      args.message, 
      args.thread_id || null,
      args.additional_context || ''
    );
    
    // Format the response for Claude
    let responseText = '';
    
    // Handle different response formats from Relevance
    if (result.output) {
      responseText = typeof result.output === 'string' 
        ? result.output 
        : JSON.stringify(result.output, null, 2);
    } else if (result.message) {
      responseText = result.message;
    } else {
      responseText = JSON.stringify(result, null, 2);
    }
    
    return {
      content: [
        {
          type: 'text',
          text: responseText,
        },
      ],
    };
  } catch (error) {
    console.error(`Error executing agent ${fullAgentId}:`, error);
    throw new Error(`Failed to execute Relevance AI agent: ${error.message}`);
  }
}

// Initialize MCP Server
const server = new Server(
  {
    name: 'relevance-ai-agents',
    version: '2.0.0',
    description: 'Relevance AI Agent Integration - Dynamic & Scalable',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available agents
server.setRequestHandler(ListToolsRequestSchema, async () => {
  const agents = createAgentsList();
  console.log(`Listing ${agents.length} agents`);
  return { tools: agents };  // MCP calls them "tools" even though they're agents
});

// Execute agent
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  return await handleAgentCall(name, args);
});

// Helper function to handle MCP HTTP requests
async function handleMCPHTTPRequest(req, res) {
  try {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', async () => {
      try {
        const mcpRequest = JSON.parse(body);
        console.log('MCP HTTP request:', mcpRequest.method);
        
        // Handle notifications (no id field means it's a notification)
        if (mcpRequest.id === undefined || mcpRequest.id === null) {
          console.log('MCP notification received:', mcpRequest.method);
          res.writeHead(200, { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          });
          res.end('{}');
          return;
        }
        
        // Handle MCP protocol over HTTP
        if (mcpRequest.method === 'initialize') {
          const initResponse = {
            jsonrpc: '2.0',
            id: mcpRequest.id,
            result: {
              protocolVersion: '2024-11-05',
              capabilities: {
                tools: {}
              },
              serverInfo: {
                name: 'relevance-ai-agents',
                version: '2.0.0'
              }
            }
          };
          
          res.writeHead(200, { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          });
          res.end(JSON.stringify(initResponse));
          return;
        }
        
        // Handle tools/list (returns agents)
        if (mcpRequest.method === 'tools/list') {
          console.log('Agents list requested');
          
          const response = {
            jsonrpc: '2.0',
            id: mcpRequest.id,
            result: {
              tools: createAgentsList()
            }
          };
          
          res.writeHead(200, { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          });
          res.end(JSON.stringify(response));
          return;
        }
        
        // Handle tools/call (executes agent)
        if (mcpRequest.method === 'tools/call') {
          console.log('Agent call requested:', mcpRequest.params?.name);
          
          const agentResult = await handleAgentCall(
            mcpRequest.params.name,
            mcpRequest.params.arguments || {}
          );
          
          const response = {
            jsonrpc: '2.0',
            id: mcpRequest.id,
            result: agentResult
          };
          
          res.writeHead(200, { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          });
          res.end(JSON.stringify(response));
          return;
        }
        
        // For any other methods
        if (mcpRequest.method && mcpRequest.method.startsWith('notifications/')) {
          const response = {
            jsonrpc: '2.0',
            id: mcpRequest.id,
            result: null
          };
          
          res.writeHead(200, { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          });
          res.end(JSON.stringify(response));
          return;
        }
        
        // Unsupported method
        console.log('Unsupported method:', mcpRequest.method);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          jsonrpc: '2.0',
          id: mcpRequest.id,
          error: { code: -32601, message: 'Method not found' }
        }));
        
      } catch (parseError) {
        console.log('MCP HTTP parse error:', parseError);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          jsonrpc: '2.0',
          error: { code: -32700, message: 'Parse error' }
        }));
      }
    });
    
  } catch (error) {
    console.log('MCP HTTP error:', error);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      jsonrpc: '2.0',
      error: { code: -32603, message: 'Internal error' }
    }));
  }
}

// HTTP Server with SSE support (LinkedIn pattern that works!)
const httpServer = createServer(async (req, res) => {
  const parsedUrl = parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // Handle OPTIONS requests for CORS
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept',
      'Access-Control-Max-Age': '86400'
    });
    res.end();
    return;
  }

  // Health check endpoint
  if (pathname === '/health') {
    res.writeHead(200, { 
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify({
      status: 'healthy',
      service: 'relevance-ai-agents-mcp',
      agents: agentIds.length,
      region: RELEVANCE_REGION,
      endpoints: ['/health', '/sse', '/ (MCP-HTTP)'],
      timestamp: new Date().toISOString(),
    }));
    return;
  }

  // SSE endpoint for Claude connection
  if (pathname === '/sse') {
    console.log('SSE connection requested');
    
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'X-Accel-Buffering': 'no'
    });

    const transport = new SSEServerTransport('/sse', res);
    await server.connect(transport);
    
    req.on('close', () => {
      console.log('SSE connection closed');
    });
    
    return;
  }

  // Root endpoint - Handle MCP over HTTP
  if (pathname === '/' && req.method === 'POST') {
    console.log('MCP HTTP request to root endpoint');
    await handleMCPHTTPRequest(req, res);
    return;
  }

  // Default GET response for root
  if (pathname === '/') {
    res.writeHead(200, { 
      'Content-Type': 'text/plain',
      'Access-Control-Allow-Origin': '*'
    });
    res.end('Relevance AI Agents MCP Server - Ready for connections');
    return;
  }

  // 404 for all other paths
  res.writeHead(404, { 
    'Content-Type': 'text/plain',
    'Access-Control-Allow-Origin': '*'
  });
  res.end('Not Found - Available: /, /health, /sse');
});

// Start the server
async function main() {
  httpServer.listen(PORT, () => {
    console.log(`🚀 HTTP server running on port ${PORT}`);
    console.log(`📡 SSE endpoint: http://localhost:${PORT}/sse`);
    console.log(`💚 Health check: http://localhost:${PORT}/health`);
    console.log(`🤖 ${agentIds.length} agents available`);
  });

  console.log('✨ Relevance AI Agents MCP Server - Version 2.0');
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🎯 Region: ${RELEVANCE_REGION}`);
  console.log(`🤖 ${agentIds.length} agents loaded and ready`);
}

main().catch((error) => {
  console.error('💥 Failed to start server:', error);
  process.exit(1);
});