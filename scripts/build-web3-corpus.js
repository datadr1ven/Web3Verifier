#!/usr/bin/env node

/**
 * Web3 Data Corpus Builder for Algolia Agent Studio
 *
 * This script collects web3 project data from various public APIs
 * and formats it for indexing in Algolia.
 *
 * Run with: node scripts/build-web3-corpus.js
 */

const fs = require('fs');
const https = require('https');

// Configuration
const OUTPUT_FILE = 'web3-projects-corpus.json';

// Web3 project data sources
const DATA_SOURCES = {
  defillama: {
    url: 'https://api.llama.fi/protocols',
    transform: (data) => {
      return data.map(protocol => ({
        objectID: `defillama-${protocol.slug}`,
        project_name: protocol.name,
        chain: protocol.chains?.[0] || 'ethereum',
        category: protocol.category || 'DeFi',
        tvl_usd: protocol.tvl || 0,
        audit_status: protocol.audits?.length > 0 ? 'audited' : 'unaudited',
        audit_firms: protocol.audits || [],
        verified_contracts: true, // Assume verified if in DefiLlama
        sentiment_score: 0.7, // Placeholder - would need sentiment analysis
        risk_flags: [], // Manual review needed
        docs_url: protocol.url || '',
        defillama_slug: protocol.slug,
        data_source: 'defillama',
        last_updated: new Date().toISOString()
      }));
    }
  },

  // Add more data sources as needed
  // etherscan: { ... },
  // github: { ... },
  // certik: { ... }
};

// Helper function to fetch JSON data
function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (err) {
          reject(err);
        }
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

// Main data collection function
async function buildCorpus() {
  console.log('🏗️  Building Web3 Data Corpus for Algolia Agent Studio...\n');

  const allProjects = [];

  for (const [sourceName, sourceConfig] of Object.entries(DATA_SOURCES)) {
    console.log(`📡 Fetching data from ${sourceName}...`);

    try {
      const rawData = await fetchJson(sourceConfig.url);
      const transformedData = sourceConfig.transform(rawData);

      console.log(`✅ Collected ${transformedData.length} projects from ${sourceName}`);
      allProjects.push(...transformedData);

      // Add delay to be respectful to APIs
      await new Promise(resolve => setTimeout(resolve, 1000));

    } catch (error) {
      console.error(`❌ Error fetching from ${sourceName}:`, error.message);
    }
  }

  // Remove duplicates based on project name
  const uniqueProjects = allProjects.filter((project, index, self) =>
    index === self.findIndex(p => p.project_name.toLowerCase() === project.project_name.toLowerCase())
  );

  // Sort by TVL (highest first)
  uniqueProjects.sort((a, b) => (b.tvl_usd || 0) - (a.tvl_usd || 0));

  // Limit to top 200 projects for free tier
  const finalProjects = uniqueProjects.slice(0, 200);

  // Write to file
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(finalProjects, null, 2));

  console.log(`\n🎉 Corpus built successfully!`);
  console.log(`📊 Total projects: ${finalProjects.length}`);
  console.log(`💾 Saved to: ${OUTPUT_FILE}`);
  console.log(`\n📤 Next: Upload this file to your Algolia index`);

  // Show sample data
  if (finalProjects.length > 0) {
    console.log(`\n📋 Sample project data:`);
    console.log(JSON.stringify(finalProjects[0], null, 2));
  }
}

// Enhanced data with manual risk assessments
function enhanceWithRiskData(projects) {
  // This would be a manual process - for now, just add some basic risk flags
  const highRiskCategories = ['Meme', 'NFT', 'Gaming'];
  const lowRiskIndicators = ['audited', 'verified_contracts', 'high_tvl'];

  return projects.map(project => {
    const riskFlags = [];

    // Add risk flags based on category
    if (highRiskCategories.some(cat => project.category?.includes(cat))) {
      riskFlags.push('high_volatility');
    }

    // Add risk flags based on TVL
    if ((project.tvl_usd || 0) < 1000000) {
      riskFlags.push('low_tvl');
    }

    // Add risk flags based on audit status
    if (project.audit_status === 'unaudited') {
      riskFlags.push('no_audit');
    }

    // Calculate enhanced sentiment score
    let sentimentScore = 0.5; // baseline

    if (project.audit_status === 'audited') sentimentScore += 0.2;
    if (project.verified_contracts) sentimentScore += 0.1;
    if ((project.tvl_usd || 0) > 10000000) sentimentScore += 0.2;
    if (riskFlags.length === 0) sentimentScore += 0.1;

    sentimentScore = Math.min(1.0, sentimentScore);

    return {
      ...project,
      risk_flags: riskFlags,
      sentiment_score: sentimentScore
    };
  });
}

// Run the script
if (require.main === module) {
  buildCorpus().catch(console.error);
}

module.exports = { buildCorpus, enhanceWithRiskData };