// Real Algolia Agent Studio service for Web3 Verifier Agent
// Connects to your actual Agent Studio endpoint for web3 verification

export interface AgentStudioResponse {
  trustScore: number;
  summary: string;
  positives: string[];
  redFlags: string[];
  sources: Array<{ title: string; url: string }>;
  rawResponse?: string;
}

export interface AgentStudioRequest {
  query: string;
  context?: string;
}

interface AgentStudioApiResponse {
  response?: string;
  answer?: string;
  content?: string;
  [key: string]: unknown;
}

// Agent Studio API configuration
const AGENT_STUDIO_ENDPOINT = process.env.NEXT_PUBLIC_AGENT_STUDIO_ENDPOINT || '';
const AGENT_STUDIO_API_KEY = process.env.NEXT_PUBLIC_AGENT_STUDIO_API_KEY || '';

// Real Agent Studio API call
export async function queryAgentStudio(request: AgentStudioRequest): Promise<AgentStudioResponse> {
  if (!AGENT_STUDIO_ENDPOINT || !AGENT_STUDIO_API_KEY) {
    throw new Error('Agent Studio credentials not configured. Please set NEXT_PUBLIC_AGENT_STUDIO_ENDPOINT and NEXT_PUBLIC_AGENT_STUDIO_API_KEY environment variables.');
  }

  try {
    const response = await fetch(AGENT_STUDIO_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AGENT_STUDIO_API_KEY}`,
        // Add any other required headers from your Agent Studio setup
      },
      body: JSON.stringify({
        query: request.query,
        context: request.context,
        // Add any other required parameters for your agent
      }),
    });

    if (!response.ok) {
      throw new Error(`Agent Studio API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    // Parse Agent Studio response into our expected format
    // This depends on how you've configured your agent to respond
    return parseAgentStudioResponse(data);

  } catch (error) {
    console.error('Agent Studio API call failed:', error);

    // Fallback to generic response on API failure
    return {
      trustScore: 0,
      summary: "I'm having trouble connecting to my verification database right now. Please try again later or check the project's official sources directly.",
      positives: [],
      redFlags: [
        "⚠️ Unable to retrieve verification data",
        "⚠️ Please verify information from official sources"
      ],
      sources: [
        { title: "DefiLlama", url: "https://defillama.com/" },
        { title: "DeFi Pulse", url: "https://defipulse.com/" }
      ],
      rawResponse: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Parse Agent Studio response into our structured format
function parseAgentStudioResponse(data: AgentStudioApiResponse): AgentStudioResponse {
  // This parsing depends on your Agent Studio agent's response format
  // You'll need to adjust this based on how you configure your agent

  // Example parsing - adjust based on your agent's actual response structure
  const rawResponse = data.response || data.answer || data.content || '';

  // Extract trust score (look for patterns like "trust score: 8" or "8/10")
  const trustScoreMatch = rawResponse.match(/trust score[:\s]*(\d+)/i) ||
                         rawResponse.match(/(\d+)\/10/i) ||
                         rawResponse.match(/score[:\s]*(\d+)/i);

  const trustScore = trustScoreMatch ? Math.min(10, Math.max(1, parseInt(trustScoreMatch[1]))) : 5;

  // Extract summary (first paragraph or until we find structured data)
  const summary = extractSummary(rawResponse);

  // Extract positives and red flags (look for bullet points or specific patterns)
  const { positives, redFlags } = extractPositivesAndRedFlags(rawResponse);

  // Extract sources (look for URLs or citations)
  const sources = extractSources(rawResponse);

  return {
    trustScore,
    summary,
    positives,
    redFlags,
    sources,
    rawResponse
  };
}

// Helper functions for parsing
function extractSummary(text: string): string {
  // Take first 1-2 sentences or until we hit structured content
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
  return sentences.slice(0, 2).join('. ').trim() + '.';
}

function extractPositivesAndRedFlags(text: string): { positives: string[], redFlags: string[] } {
  const positives: string[] = [];
  const redFlags: string[] = [];

  // Look for positive indicators
  const positivePatterns = [
    /(?:✓|positive|strength|advantage)[:\s]*(.+?)(?:\n|$)/gi,
    /good[:\s]*(.+?)(?:\n|$)/gi,
    /verified[:\s]*(.+?)(?:\n|$)/gi
  ];

  // Look for negative indicators
  const negativePatterns = [
    /(?:⚠️|warning|risk|red flag|concern)[:\s]*(.+?)(?:\n|$)/gi,
    /issue[:\s]*(.+?)(?:\n|$)/gi,
    /problem[:\s]*(.+?)(?:\n|$)/gi
  ];

  positivePatterns.forEach(pattern => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      positives.push(`✓ ${match[1].trim()}`);
    }
  });

  negativePatterns.forEach(pattern => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      redFlags.push(`⚠️ ${match[1].trim()}`);
    }
  });

  // Fallback if no structured data found
  if (positives.length === 0 && redFlags.length === 0) {
    if (text.toLowerCase().includes('safe') || text.toLowerCase().includes('trustworthy')) {
      positives.push('✓ Project appears trustworthy based on available data');
    }
    if (text.toLowerCase().includes('risk') || text.toLowerCase().includes('caution')) {
      redFlags.push('⚠️ Some risks identified - verify independently');
    }
  }

  return { positives, redFlags };
}

function extractSources(text: string): Array<{ title: string; url: string }> {
  const sources: Array<{ title: string; url: string }> = [];
  const urlPattern = /(https?:\/\/[^\s]+)/g;

  let match;
  while ((match = urlPattern.exec(text)) !== null) {
    const url = match[1];
    // Try to extract a title from nearby text
    const titleMatch = text.substring(Math.max(0, match.index - 50), match.index).match(/([^.!?\n]+)[.!?\n]*$/);
    const title = titleMatch ? titleMatch[1].trim() : 'Source';

    sources.push({ title, url });
  }

  // Add default sources if none found
  if (sources.length === 0) {
    sources.push(
      { title: "DefiLlama", url: "https://defillama.com/" },
      { title: "DeFi Pulse", url: "https://defipulse.com/" }
    );
  }

  return sources.slice(0, 3); // Limit to 3 sources
}

// Helper function to extract project name from query
export function extractProjectName(query: string): string {
  // Simple extraction - in real implementation, Agent Studio would handle this
  const commonProjects = ['uniswap', 'aave', 'compound', 'makerdao', 'sushiswap', 'pancakeswap', '1inch'];
  const lowerQuery = query.toLowerCase();

  for (const project of commonProjects) {
    if (lowerQuery.includes(project)) {
      return project;
    }
  }

  // Try to extract what looks like a project name
  const words = query.split(' ');
  for (const word of words) {
    if (word.length > 2 && !['the', 'is', 'are', 'check', 'verify', 'safe', 'trust', 'audit'].includes(word.toLowerCase())) {
      return word;
    }
  }

  return 'unknown project';
}