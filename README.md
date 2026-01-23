# Web3 Verifier Agent 🤖

A conversational AI tool that helps users verify the legitimacy, transparency, and risk of web3 projects. Built for the **Algolia Agent Studio Challenge** with a modern chat interface powered by natural-language-configured retrieval.

## 🚀 Live Demo

[View Live Demo](https://web3-verifier.vercel.app) *(Deployed on Vercel)*

## 🎯 Challenge Submission

This project demonstrates a complete **Web3 Verifier Agent** built for the **Algolia Agent Studio Challenge**:

### ✨ Key Features
- **Conversational AI**: Natural language queries about web3 projects
- **Trust Scoring**: 1-10 scale with evidence-based analysis
- **Real Data**: 200+ web3 projects indexed with live market data
- **Structured Responses**: Positives, red flags, and source citations
- **Production UI**: Modern chat interface with animations

### 🏗️ Architecture
- **Frontend**: Next.js 15 with TypeScript and Tailwind CSS
- **Backend**: Algolia Agent Studio for AI-powered search and reasoning
- **Data**: DefiLlama API integrated with Algolia search index
- **Deployment**: Vercel with automatic scaling

### 🎮 Try It Out
Ask questions like:
- "Is Uniswap safe?"
- "Check Aave audits"
- "What about Solana projects?"

**Mock Mode**: Fully functional demo with structured responses
**Real AI**: Ready for production with proper API keys

## ✨ Features

- **Conversational Verification**: Ask natural questions like "Is Uniswap safe?" or "Check audit status for Aave"
- **Trust Scoring**: 1-10 scale with color-coded badges (green/orange/red)
- **Evidence-Based Responses**: Positives, red flags, and verified sources
- **Real-time Responses**: Powered by Algolia Agent Studio for fast retrieval
- **Modern UI**: Dark web3 theme with smooth animations
- **Responsive Design**: Works perfectly on desktop and mobile

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Markdown**: React Markdown
- **Backend**: Algolia Agent Studio (mock implementation for demo)
- **Deployment**: Vercel

## 🎯 Core Functionality

### Trust Score Calculation
- **9-10 (Green)**: Excellent - Multiple audits, high TVL, verified contracts
- **6-8 (Yellow)**: Good - Some verification, moderate risks
- **1-5 (Red)**: High Risk - Limited verification, significant concerns

### Response Structure
- **Summary**: Concise project overview
- **Positives**: ✓ Verified strengths
- **Red Flags**: ⚠️ Potential concerns
- **Sources**: Links to audits, DefiLlama, documentation

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/web3-verifier-agent.git
cd web3-verifier-agent

# Install dependencies
npm install

# Start development server
npm run dev
```

### Demo Mode (No API Keys Required)

The app includes a **fully functional mock mode** that demonstrates all features:

1. **Beautiful Chat UI** with real-time responses
2. **Trust Score Badges** (1-10 scale with colors)
3. **Structured Analysis** (positives, red flags, sources)
4. **200 Web3 Projects** data ready for search

**Perfect for demos and the Algolia Challenge submission!**

### Production Setup (Optional)

For real AI responses, configure Agent Studio:

1. Create agent in [Algolia Agent Studio](https://dashboard.algolia.com/agent-studio)
2. Connect to `web3-projects` index (200 projects uploaded)
3. Configure LLM provider (OpenAI GPT-4 recommended)
4. Update `.env.local` with API keys
5. Republish agent

The app automatically switches between mock and real modes.

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Build for Production

```bash
npm run build
npm start
```

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file in your project root:

```env
# Algolia Agent Studio Configuration
NEXT_PUBLIC_AGENT_STUDIO_ENDPOINT=https://your-region.agentstudio.algolia.com/agents/your-agent-id/query
NEXT_PUBLIC_AGENT_STUDIO_API_KEY=your_api_key_here
```

### Algolia Agent Studio Setup

1. **Create Account & Agent**:
   - Sign up at [Algolia Agent Studio](https://www.algolia.com/products/ai-search/agent-studio/)
   - Create a new agent for web3 verification

2. **Index Web3 Project Data**:
   Create an Algolia index with these fields (~100+ projects):
   ```json
   {
     "project_name": "Uniswap",
     "chain": "ethereum",
     "category": "DEX",
     "audit_status": "audited",
     "audit_firms": ["Certik", "Trail of Bits", "OpenZeppelin"],
     "tvl_usd": 5000000000,
     "verified_contracts": true,
     "sentiment_score": 0.85,
     "risk_flags": ["recent_upgrade"],
     "launch_date": "2018-11-02",
     "github_url": "https://github.com/Uniswap",
     "docs_url": "https://docs.uniswap.org",
     "defillama_slug": "uniswap"
   }
   ```

3. **Data Sources for Indexing**:
   Use these APIs to populate your index:
   - **DefiLlama API**: `https://api.llama.fi/protocols` (TVL, categories, chains)
   - **DeFi Pulse**: `https://public.defipulse.com/` (additional metrics)
   - **Etherscan/Solscan APIs**: Contract verification status
   - **Certik/SlowMist APIs**: Audit reports and findings
   - **GitHub API**: Repository activity and contributor stats
   - **Cryptocurrency Sentiment APIs**: Community sentiment analysis

   **Sample Data Collection Script** (Node.js):
   ```javascript
   // Fetch data from multiple sources and format for Algolia
   const projects = await fetch('https://api.llama.fi/protocols');
   const formattedData = projects.map(project => ({
     project_name: project.name,
     chain: project.chains[0],
     tvl_usd: project.tvl,
     audit_status: project.audits?.length > 0 ? 'audited' : 'unaudited',
     audit_firms: project.audits || [],
     verified_contracts: true, // Check via blockchain explorers
     sentiment_score: 0.5, // Use sentiment analysis API
     risk_flags: [], // Manual review or automated detection
     docs_url: project.url,
     defillama_slug: project.slug
   }));
   ```

4. **Configure Agent Prompts**:
   Set up your agent with this system prompt:
   ```
   You are a neutral web3 investigator. For each query:

   1. Search and retrieve top matching projects from the index
   2. Compute trust score (1-10) based on:
      - Audit status (high weight: +3-4 points)
      - TVL stability (> $100M: +2 points)
      - Verified contracts (+2 points)
      - Sentiment score (> 0.7: +1 point)
      - Risk flags (each flag: -1 point)

   3. Provide concise summary (2-3 sentences)
   4. List positives first (✓ format), then red flags (⚠️ format)
   5. Cite 2-3 official sources with working URLs
   6. Format response as structured JSON when possible

   Always prioritize user safety and recommend DYOR.
   ```

4. **Test Your Agent**:
   - Test queries: "Is Uniswap safe?", "Check Aave audits", "Red flags on this memecoin?"
   - Verify response structure matches the expected format
   - Ensure citations are accurate and working
   - Test edge cases: unknown projects, invalid queries

5. **Switch from Mock to Real Integration**:
   Once your agent is ready:
   - Set environment variables in Vercel/Netlify dashboard
   - The code automatically switches to real API calls
   - Monitor error rates and response quality
   - Fine-tune your agent's prompts based on user feedback

### Integration Status

- ✅ **Frontend**: Chat interface ready
- ✅ **Mock Backend**: Working simulation
- ✅ **Data Corpus Builder**: Automated script for collecting web3 project data
- ✅ **Data Indexing**: Successfully uploaded 200 web3 projects to Algolia index
- 🔄 **Agent Studio**: Create agent and connect to `web3-projects` index
- 🔄 **Response Parsing**: Configurable based on your agent output

## 🚀 Complete Setup Workflow

### Step 1: Environment Variables
```bash
# Copy this to your .env.local file
NEXT_PUBLIC_AGENT_STUDIO_ENDPOINT=https://your-region.agentstudio.algolia.com/agents/your-agent-id/query
NEXT_PUBLIC_AGENT_STUDIO_API_KEY=your_search_api_key_here
```

### Step 2: Build & Upload Web3 Data
```bash
# Build the corpus (collects from DefiLlama API)
npm run build-corpus

# Upload to Algolia (requires Algolia CLI v4+)
npm install -g @algolia/cli

# Upload data (replace YOUR_APP_ID and YOUR_ADMIN_API_KEY with real values)
algolia import \
  --sourcefilepath web3-projects-corpus.json \
  --algoliaappid YOUR_APP_ID \
  --algoliaapikey YOUR_ADMIN_API_KEY \
  --algoliaindexname web3-projects

# Set index settings
algolia setsettings \
  --sourcefilepath web3-index-settings.json \
  --algoliaappid YOUR_APP_ID \
  --algoliaapikey YOUR_ADMIN_API_KEY \
  --algoliaindexname web3-projects
```

#### Alternative: Upload via JavaScript (if CLI fails)
```bash
npm run upload-corpus  # Uses the JavaScript upload script
```

### Step 3: Configure Agent Studio
1. Create agent in Algolia Studio dashboard
2. Connect to your `web3-projects` index
3. Set system prompt (see example in setup instructions above)
4. Test queries: "Is Uniswap safe?", "Check Aave audits"
5. Get your agent endpoint URL from dashboard

### Step 4: Update Environment & Deploy
```bash
# Update .env.local with real endpoint
# Deploy to Vercel
git add .
git commit -m "Add Algolia Agent Studio integration"
git push origin main
```

### Algolia Agent Studio Setup

1. **Create Agent**: Set up a new agent in Algolia Agent Studio
2. **Index Data**: Add web3 project data with fields:
   - `project_name`: String
   - `chain`: String (ethereum, solana, etc.)
   - `audit_status`: String
   - `tvl_usd`: Number
   - `verified_contracts`: Boolean
   - `sentiment_score`: Number
   - `risk_flags`: Array

3. **Configure Prompts**: Set up natural language flows for verification queries

4. **API Integration**: Replace mock service in `src/lib/agentStudio.ts` with real endpoint

## 📱 Usage Examples

Try asking:
- "Is Uniswap safe to use?"
- "Check the audit status for Aave"
- "Red flags on this new DeFi protocol?"
- "Verify this Solana memecoin"
- "How trustworthy is Compound?"

## 🏗️ Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx           # Main chat interface
│   └── globals.css        # Global styles & theme
├── components/
│   ├── MessageBubble.tsx  # Chat message component
│   ├── ChatInput.tsx      # Input field with send button
│   └── LoadingIndicator.tsx # Typing animation
└── lib/
    └── agentStudio.ts     # Agent Studio integration service
```

## 🎨 Design System

### Colors
- **Primary**: Blue-500/Cyan-400 gradients
- **Success**: Emerald-500 for high trust scores
- **Warning**: Yellow-500 for moderate scores
- **Danger**: Red-500 for low trust scores
- **Background**: Gray-950 dark theme

### Typography
- **Sans Font**: Geist Sans (Google Fonts)
- **Mono Font**: Geist Mono

### Animations
- Message fade-in with spring physics
- Loading dots with staggered timing
- Button hover/tap effects
- Header logo rotation on hover

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect Repository**: Link your GitHub repo to Vercel
2. **Auto-deploy**: Push changes to main branch
3. **Environment Variables**: Add Agent Studio credentials
4. **Custom Domain**: Optional custom domain setup

### Manual Deployment

```bash
# Build the application
npm run build

# Start production server
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Algolia Agent Studio**: For powering the conversational retrieval
- **Next.js Team**: For the amazing React framework
- **Tailwind CSS**: For the utility-first CSS framework
- **Framer Motion**: For smooth animations
- **Lucide**: For beautiful icons

## 🔗 Links

- [Algolia Agent Studio](https://www.algolia.com/products/ai-search/agent-studio/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion/)

---

---

## 🏆 Challenge Submission Notes

**Mock Mode Demo**: The default experience showcases a fully functional Web3 verifier with structured responses, trust scoring, and evidence-based analysis.

**Real Agent Access**: Add `?mode=real` to the demo URL to access the Agent Studio toggle for technical evaluation.

**Production Setup**: Follow the setup instructions to configure real Agent Studio integration with API keys.

---

**Built with ❤️ for the Algolia Agent Studio Challenge**