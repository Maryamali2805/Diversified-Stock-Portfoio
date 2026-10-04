/* ========================================================
   PortfolioIQ — app.js
   Stock data, portfolio generation, chart rendering
   ======================================================== */

'use strict';

// ── Color palette (mirrors CSS vars) ──────────────────────────────────────────
const COLORS = [
  '#58a6ff','#3fb950','#f0883e','#bc8cff',
  '#f85149','#ffa657','#79c0ff','#56d364',
  '#ff7b72','#d2a8ff','#e3b341','#80ffea'
];

// ── Sector tag colors ─────────────────────────────────────────────────────────
const SECTOR_COLORS = {
  'Technology':           { bg: 'rgba(88,166,255,.12)',  border: '#58a6ff', text: '#58a6ff' },
  'Healthcare':           { bg: 'rgba(63,185,80,.12)',   border: '#3fb950', text: '#3fb950' },
  'Consumer Staples':     { bg: 'rgba(188,140,255,.12)', border: '#bc8cff', text: '#bc8cff' },
  'Consumer Disc.':       { bg: 'rgba(240,136,62,.12)',  border: '#f0883e', text: '#f0883e' },
  'Financials':           { bg: 'rgba(227,179,65,.12)',  border: '#e3b341', text: '#e3b341' },
  'Energy':               { bg: 'rgba(248,81,73,.12)',   border: '#f85149', text: '#f85149' },
  'Telecom':              { bg: 'rgba(128,255,234,.12)', border: '#80ffea', text: '#80ffea' },
  'Utilities':            { bg: 'rgba(121,192,255,.12)', border: '#79c0ff', text: '#79c0ff' },
  'Industrials':          { bg: 'rgba(255,166,87,.12)',  border: '#ffa657', text: '#ffa657' },
  'Semiconductors':       { bg: 'rgba(88,166,255,.12)',  border: '#58a6ff', text: '#58a6ff' },
  'E-commerce':           { bg: 'rgba(240,136,62,.12)',  border: '#f0883e', text: '#f0883e' },
  'Fintech':              { bg: 'rgba(227,179,65,.12)',  border: '#e3b341', text: '#e3b341' },
  'Cybersecurity':        { bg: 'rgba(248,81,73,.12)',   border: '#f85149', text: '#f85149' },
  'AI/Data':              { bg: 'rgba(188,140,255,.12)', border: '#bc8cff', text: '#bc8cff' },
  'Cloud Analytics':      { bg: 'rgba(128,255,234,.12)', border: '#80ffea', text: '#80ffea' },
  'Crypto Exchange':      { bg: 'rgba(63,185,80,.12)',   border: '#3fb950', text: '#3fb950' },
  'Gaming/Metaverse':     { bg: 'rgba(255,166,87,.12)',  border: '#ffa657', text: '#ffa657' },
  'Diversified':          { bg: 'rgba(188,140,255,.12)', border: '#bc8cff', text: '#bc8cff' },
  'EV/Cleantech':         { bg: 'rgba(63,185,80,.12)',   border: '#3fb950', text: '#3fb950' },
  'Cloud/SaaS':           { bg: 'rgba(88,166,255,.12)',  border: '#58a6ff', text: '#58a6ff' },
};

function sectorStyle(sector) {
  return SECTOR_COLORS[sector] || { bg: 'rgba(139,148,158,.12)', border: '#8b949e', text: '#8b949e' };
}

// ── Stock database ────────────────────────────────────────────────────────────
// Each stock: ticker, name, sector, allocation weights per strategy (0 = not included),
//   thesis, metrics (pe, div, yoy — estimated/illustrative figures for educational purposes)
const STOCKS = [
  // ─ CONSERVATIVE ─────────────────────────────────────────────────────────
  {
    ticker: 'JNJ', name: 'Johnson & Johnson', sector: 'Healthcare',
    weight: { conservative: 10, growth: 0, aggressive: 0 },
    thesis: 'A 130-year-old healthcare giant with a near-unbreakable dividend streak (60+ consecutive years of increases). Its diversified mix of pharmaceuticals, MedTech, and consumer health provides recession-resilient cash flows, making it a cornerstone defensive holding.',
    metrics: { pe: '14×', div: '3.2%', yoy: '+7%' }
  },
  {
    ticker: 'PG', name: 'Procter & Gamble', sector: 'Consumer Staples',
    weight: { conservative: 10, growth: 0, aggressive: 0 },
    thesis: 'Owner of iconic brands like Tide, Gillette, and Pampers, P&G enjoys extraordinary pricing power. Consumers keep buying these essentials regardless of economic conditions, generating reliable free cash flow and a Dividend King track record (67+ years of raises).',
    metrics: { pe: '25×', div: '2.5%', yoy: '+5%' }
  },
  {
    ticker: 'KO', name: 'Coca-Cola', sector: 'Consumer Staples',
    weight: { conservative: 9, growth: 0, aggressive: 0 },
    thesis: 'The world\'s most recognized beverage brand, operating in 200+ countries. Coca-Cola\'s vast distribution moat, franchise bottling model, and 60-year dividend growth streak make it a textbook "sleep well at night" investment for capital preservation.',
    metrics: { pe: '23×', div: '3.1%', yoy: '+6%' }
  },
  {
    ticker: 'BRK.B', name: 'Berkshire Hathaway B', sector: 'Diversified',
    weight: { conservative: 14, growth: 5, aggressive: 0 },
    thesis: 'Berkshire is effectively a diversified fund managed by one of history\'s greatest capital allocators. Its $300B+ equity portfolio, wholly-owned businesses (GEICO, BNSF, energy utilities), and fortress balance sheet (~$150B cash) provide broad market exposure with downside protection.',
    metrics: { pe: '20×', div: '0%', yoy: '+12%' }
  },
  {
    ticker: 'WMT', name: 'Walmart', sector: 'Consumer Staples',
    weight: { conservative: 9, growth: 5, aggressive: 0 },
    thesis: 'The world\'s largest retailer is reinventing itself as a technology-driven omnichannel powerhouse. Its scale-driven cost advantages, growing high-margin advertising business, and near-50-year dividend history give it both defensive and modest growth characteristics.',
    metrics: { pe: '32×', div: '1.3%', yoy: '+9%' }
  },
  {
    ticker: 'NEE', name: 'NextEra Energy', sector: 'Utilities',
    weight: { conservative: 9, growth: 0, aggressive: 0 },
    thesis: 'The world\'s largest producer of wind and solar energy, NextEra dominates the clean energy transition while maintaining the regulated utility stability investors depend on. Its 10%+ annual dividend growth target is exceptional for the utilities sector.',
    metrics: { pe: '19×', div: '2.8%', yoy: '+10%' }
  },
  {
    ticker: 'MCD', name: "McDonald's", sector: 'Consumer Disc.',
    weight: { conservative: 9, growth: 6, aggressive: 0 },
    thesis: 'McDonald\'s is a real estate and franchise empire disguised as a restaurant chain. With 95% of locations franchised, the company collects rent and royalties in good times and bad, producing remarkably stable cash flows and 47 consecutive years of dividend growth.',
    metrics: { pe: '22×', div: '2.4%', yoy: '+8%' }
  },
  {
    ticker: 'VZ', name: 'Verizon Communications', sector: 'Telecom',
    weight: { conservative: 8, growth: 0, aggressive: 0 },
    thesis: 'Verizon\'s nationwide 5G network infrastructure generates steady subscription revenue that\'s about as recession-proof as it gets — people don\'t cancel their phone plans in downturns. A ~6% dividend yield makes it attractive for income-focused investors.',
    metrics: { pe: '9×', div: '6.3%', yoy: '+2%' }
  },
  {
    ticker: 'XOM', name: 'ExxonMobil', sector: 'Energy',
    weight: { conservative: 8, growth: 0, aggressive: 0 },
    thesis: 'ExxonMobil combines the energy sector\'s highest-quality balance sheet with the industry\'s best low-cost production assets. Its disciplined capital allocation, pivot to low-cost barrels, and 40+ year dividend growth streak make it the go-to energy holding for conservative investors.',
    metrics: { pe: '13×', div: '3.7%', yoy: '+14%' }
  },
  {
    ticker: 'PFE', name: 'Pfizer', sector: 'Healthcare',
    weight: { conservative: 8, growth: 0, aggressive: 0 },
    thesis: 'Trading at historically low valuations after pandemic-related revenue normalization, Pfizer\'s deep pipeline, recently acquired oncology assets, and near-6% dividend yield offer compelling risk/reward for patient investors willing to look past short-term headwinds.',
    metrics: { pe: '11×', div: '5.9%', yoy: '+4%' }
  },
  {
    ticker: 'SO', name: 'Southern Company', sector: 'Utilities',
    weight: { conservative: 7, growth: 0, aggressive: 0 },
    thesis: 'A regulated electric and natural gas utility serving the U.S. Southeast, Southern Company delivers bond-like predictability with equity-like returns. Rate-regulated earnings, a growing nuclear portfolio, and 22+ years of consecutive dividend increases define its appeal.',
    metrics: { pe: '17×', div: '3.9%', yoy: '+4%' }
  },
  {
    ticker: 'T', name: 'AT&T', sector: 'Telecom',
    weight: { conservative: 7, growth: 0, aggressive: 0 },
    thesis: 'Post-restructuring AT&T is a streamlined telecom focused on wireless and fiber broadband — two of the fastest-growing utility-like services. A high single-digit P/E and 5%+ dividend yield offer significant margin of safety after several years of portfolio de-risking.',
    metrics: { pe: '10×', div: '5.4%', yoy: '+1%' }
  },

  // ─ GROWTH ───────────────────────────────────────────────────────────────
  {
    ticker: 'AAPL', name: 'Apple', sector: 'Technology',
    weight: { conservative: 0, growth: 14, aggressive: 0 },
    thesis: 'Apple\'s vertically integrated hardware-software ecosystem creates one of the strongest consumer loyalty moats in history. Its rapidly expanding Services segment (App Store, iCloud, Apple Pay) drives higher-margin, recurring revenue that is transforming the company\'s earnings quality.',
    metrics: { pe: '28×', div: '0.6%', yoy: '+9%' }
  },
  {
    ticker: 'MSFT', name: 'Microsoft', sector: 'Technology',
    weight: { conservative: 0, growth: 14, aggressive: 0 },
    thesis: 'Microsoft\'s Azure cloud platform (the #2 global cloud) and dominant enterprise software suite position it at the center of AI adoption in the workplace. Its Copilot AI integration across 365, GitHub, and Azure creates multiple high-margin revenue expansion vectors.',
    metrics: { pe: '32×', div: '0.8%', yoy: '+16%' }
  },
  {
    ticker: 'GOOGL', name: 'Alphabet (Google)', sector: 'Technology',
    weight: { conservative: 0, growth: 12, aggressive: 0 },
    thesis: 'Alphabet\'s search monopoly and YouTube empire generate staggering free cash flow, while Google Cloud\'s rapid growth and AI leadership (Gemini models) open a massive second act. Trading at a discount to peers despite arguably the best AI infrastructure in the industry.',
    metrics: { pe: '23×', div: '0.5%', yoy: '+15%' }
  },
  {
    ticker: 'AMZN', name: 'Amazon', sector: 'Technology',
    weight: { conservative: 0, growth: 11, aggressive: 0 },
    thesis: 'AWS — the world\'s largest cloud provider — generates the bulk of Amazon\'s profits and is seeing accelerating growth from AI workloads. The retail segment, long a drag on margins, is finally becoming highly profitable through third-party seller fees, advertising, and logistics efficiency.',
    metrics: { pe: '38×', div: '0%', yoy: '+11%' }
  },
  {
    ticker: 'NVDA', name: 'NVIDIA', sector: 'Semiconductors',
    weight: { conservative: 0, growth: 8, aggressive: 14 },
    thesis: 'NVIDIA\'s GPU architecture has become the de facto standard for AI training and inference workloads. With 80%+ data center GPU market share and a growing software moat (CUDA ecosystem), it sits at the chokepoint of the most important technology buildout of the decade.',
    metrics: { pe: '35×', div: '0.03%', yoy: '+122%' }
  },
  {
    ticker: 'V', name: 'Visa', sector: 'Financials',
    weight: { conservative: 0, growth: 9, aggressive: 0 },
    thesis: 'Visa\'s duopoly payment network processes trillions of dollars annually as a toll booth on global commerce. Asset-light, with 50%+ net margins and zero credit risk, it benefits from the secular shift away from cash and the long runway of digital payment adoption in emerging markets.',
    metrics: { pe: '29×', div: '0.8%', yoy: '+10%' }
  },
  {
    ticker: 'MA', name: 'Mastercard', sector: 'Financials',
    weight: { conservative: 0, growth: 9, aggressive: 0 },
    thesis: 'Like Visa, Mastercard operates the pipes of global digital commerce — but with stronger emerging market exposure and a faster-growing services segment. A powerful network effect means each new merchant and cardholder added makes the network more valuable for everyone.',
    metrics: { pe: '33×', div: '0.7%', yoy: '+12%' }
  },
  {
    ticker: 'UNH', name: 'UnitedHealth Group', sector: 'Healthcare',
    weight: { conservative: 0, growth: 9, aggressive: 0 },
    thesis: 'UnitedHealth\'s dual-engine model — insurance (UnitedHealthcare) and health services (Optum) — creates a vertically integrated healthcare powerhouse. Optum\'s data analytics and pharmacy services generate high-value recurring revenue, while the insurance arm benefits from long-term demographic tailwinds.',
    metrics: { pe: '16×', div: '1.6%', yoy: '+13%' }
  },
  {
    ticker: 'COST', name: 'Costco', sector: 'Consumer Staples',
    weight: { conservative: 0, growth: 8, aggressive: 0 },
    thesis: 'Costco\'s membership model — 93% renewal rate — generates high-quality recurring revenue before a single item is sold. It competes on relentless low-price discipline, earning fierce customer loyalty. Membership fee increases are almost guaranteed earnings growth triggers.',
    metrics: { pe: '50×', div: '0.6%', yoy: '+7%' }
  },
  {
    ticker: 'HD', name: 'Home Depot', sector: 'Consumer Disc.',
    weight: { conservative: 0, growth: 8, aggressive: 0 },
    thesis: 'Home Depot dominates home improvement retail with a $500B market opportunity and growing Pro contractor segment. Its supply chain investments and digital tools are widening its lead over Lowe\'s, while a housing market recovery would add a meaningful revenue tailwind.',
    metrics: { pe: '24×', div: '2.5%', yoy: '+4%' }
  },
  {
    ticker: 'LLY', name: 'Eli Lilly', sector: 'Healthcare',
    weight: { conservative: 0, growth: 10, aggressive: 0 },
    thesis: 'Lilly\'s GLP-1 franchise (Mounjaro/Zepbound for diabetes and obesity) addresses a 1B+ person global market. Tirzepatide\'s clinical superiority, strong pipeline in Alzheimer\'s and oncology, and manufacturing capacity investments position Lilly as one of the decade\'s defining growth stories in pharma.',
    metrics: { pe: '45×', div: '0.7%', yoy: '+36%' }
  },
  {
    ticker: 'META', name: 'Meta Platforms', sector: 'Technology',
    weight: { conservative: 0, growth: 8, aggressive: 0 },
    thesis: 'Meta\'s 3B+ daily active users across Facebook, Instagram, and WhatsApp form an unparalleled advertising ecosystem. Year of Efficiency cost restructuring dramatically expanded margins, while AI-driven ad targeting improvements and monetization of Reels and WhatsApp Business are driving reacceleration.',
    metrics: { pe: '24×', div: '0.4%', yoy: '+22%' }
  },

  // ─ AGGRESSIVE ───────────────────────────────────────────────────────────
  {
    ticker: 'TSLA', name: 'Tesla', sector: 'EV/Cleantech',
    weight: { conservative: 0, growth: 0, aggressive: 12 },
    thesis: 'Tesla\'s real long-term value lies beyond cars: its AI-powered Full Self-Driving technology, Optimus humanoid robot, and Megapack energy storage business are each standalone trillion-dollar opportunities. The energy and services segments are growing faster than automotive and carry higher margins.',
    metrics: { pe: '75×', div: '0%', yoy: '-1%' }
  },
  {
    ticker: 'AMD', name: 'Advanced Micro Devices', sector: 'Semiconductors',
    weight: { conservative: 0, growth: 0, aggressive: 10 },
    thesis: 'AMD is the most credible challenger to NVIDIA in AI accelerators, with its MI300X GPU gaining traction among hyperscalers seeking to diversify chip supply. Simultaneously, AMD continues to gain CPU market share from Intel across server, desktop, and laptop markets — a multi-front growth story.',
    metrics: { pe: '95×', div: '0%', yoy: '+18%' }
  },
  {
    ticker: 'SHOP', name: 'Shopify', sector: 'E-commerce',
    weight: { conservative: 0, growth: 0, aggressive: 9 },
    thesis: 'Shopify has evolved from a simple website builder into the "operating system" for commerce — handling payments, shipping, financing, and international expansion for 2M+ merchants. As it moves upmarket to enterprise and expands its Merchant Solutions attach rate, take-rate expansion drives powerful operating leverage.',
    metrics: { pe: '70×', div: '0%', yoy: '+23%' }
  },
  {
    ticker: 'MELI', name: 'MercadoLibre', sector: 'E-commerce',
    weight: { conservative: 0, growth: 0, aggressive: 9 },
    thesis: 'The "Amazon + PayPal" of Latin America, MercadoLibre dominates e-commerce and fintech across a 650M-person market still in early innings of digital adoption. Its Mercado Pago fintech arm serves the 50%+ of LatAm adults who are unbanked, representing a massive untapped runway.',
    metrics: { pe: '55×', div: '0%', yoy: '+39%' }
  },
  {
    ticker: 'CRWD', name: 'CrowdStrike', sector: 'Cybersecurity',
    weight: { conservative: 0, growth: 0, aggressive: 9 },
    thesis: 'CrowdStrike\'s cloud-native Falcon platform uses AI to detect and stop breaches faster than traditional security tools. Its expanding platform (30+ modules from one agent) creates powerful cross-sell opportunities, while rising cyber threats ensure this is one of the most durable spending categories in enterprise IT.',
    metrics: { pe: '85×', div: '0%', yoy: '+32%' }
  },
  {
    ticker: 'PLTR', name: 'Palantir Technologies', sector: 'AI/Data',
    weight: { conservative: 0, growth: 0, aggressive: 8 },
    thesis: 'Palantir\'s AIP (Artificial Intelligence Platform) is rapidly becoming the AI deployment layer of choice for large enterprises and defense agencies. Accelerating U.S. commercial growth, massive government contract pipeline, and an early-mover moat in mission-critical AI workflows drive the bull case.',
    metrics: { pe: '120×', div: '0%', yoy: '+30%' }
  },
  {
    ticker: 'DDOG', name: 'Datadog', sector: 'Cloud Analytics',
    weight: { conservative: 0, growth: 0, aggressive: 8 },
    thesis: 'Datadog is the leading observability platform for cloud-native applications, monitoring infrastructure, logs, and security in a single pane of glass. As AI workloads proliferate and cloud complexity grows, the need for real-time monitoring expands Datadog\'s TAM and drives multi-product adoption.',
    metrics: { pe: '75×', div: '0%', yoy: '+27%' }
  },
  {
    ticker: 'SQ', name: 'Block (Square)', sector: 'Fintech',
    weight: { conservative: 0, growth: 0, aggressive: 8 },
    thesis: 'Block\'s dual ecosystem — Square for small business payments and Cash App for consumer finance — creates two powerful growth engines. Cash App\'s 55M+ actives are increasingly using it for banking, investing, and Bitcoin, while Square GPV growth and international expansion address a massive untapped market.',
    metrics: { pe: '40×', div: '0%', yoy: '+13%' }
  },
  {
    ticker: 'SNOW', name: 'Snowflake', sector: 'Cloud/SaaS',
    weight: { conservative: 0, growth: 0, aggressive: 8 },
    thesis: 'Snowflake\'s Data Cloud allows companies to store, share, and query data across multiple cloud providers with ease. Its unique consumption-based model means revenue scales directly with customer data growth, and its new AI/ML features are turning it into the central data platform for enterprise AI applications.',
    metrics: { pe: '200×', div: '0%', yoy: '+29%' }
  },
  {
    ticker: 'COIN', name: 'Coinbase Global', sector: 'Crypto Exchange',
    weight: { conservative: 0, growth: 0, aggressive: 7 },
    thesis: 'As the leading regulated crypto exchange in the U.S., Coinbase is positioned to capture institutional flows in a maturing crypto market. Its diversification into staking, custodial services, and Base (its own L2 blockchain) reduces reliance on volatile trading fees and builds durable recurring revenue.',
    metrics: { pe: '28×', div: '0%', yoy: '+108%' }
  },
  {
    ticker: 'RBLX', name: 'Roblox', sector: 'Gaming/Metaverse',
    weight: { conservative: 0, growth: 0, aggressive: 6 },
    thesis: 'Roblox is a generational platform: 80M+ daily users building and consuming user-generated 3D experiences. While still in early monetization, the aging-up of its Gen Z user base into higher-spending demographics and expansion into advertising and virtual goods markets could unlock significant revenue growth.',
    metrics: { pe: 'N/A', div: '0%', yoy: '+19%' }
  },
  {
    ticker: 'AI', name: 'C3.ai', sector: 'AI/Data',
    weight: { conservative: 0, growth: 0, aggressive: 6 },
    thesis: 'C3.ai provides pre-built AI applications for enterprise customers in manufacturing, energy, and government — reducing the time-to-deployment for AI projects from months to weeks. A high-risk, high-reward play on the enterprise AI adoption wave, with significant government and defense contract upside.',
    metrics: { pe: 'N/A', div: '0%', yoy: '+27%' }
  },
];

// ── Expected annual return assumptions (for projection) ──────────────────────
const RETURN_ASSUMPTIONS = {
  conservative: 0.07,  // 7% avg annual
  growth:       0.10,  // 10%
  aggressive:   0.14,  // 14%
};

const STRATEGY_LABELS = {
  conservative: 'Conservative',
  growth:       'Growth',
  aggressive:   'Aggressive',
};

const STRATEGY_ICONS = {
  conservative: '🛡️',
  growth:       '🌱',
  aggressive:   '🔥',
};

// ── DOM references ────────────────────────────────────────────────────────────
const form           = document.getElementById('portfolioForm');
const builderSection = document.getElementById('builder');
const resultsSection = document.getElementById('results');
const rebuildBtn     = document.getElementById('rebuildBtn');

let selectedStrategy = 'growth';
let selectedTF       = 5;
let donutAnimFrame   = null;

// ── Strategy card interaction ─────────────────────────────────────────────────
document.querySelectorAll('.strategy-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.strategy-card').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    card.querySelector('input[type="radio"]').checked = true;
    selectedStrategy = card.dataset.strategy;
  });
});

// ── Timeframe pill interaction ────────────────────────────────────────────────
document.querySelectorAll('.pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    selectedTF = parseInt(pill.dataset.tf, 10);
  });
});

// ── Rebuild button ────────────────────────────────────────────────────────────
rebuildBtn.addEventListener('click', () => {
  resultsSection.classList.add('hidden');
  builderSection.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ── Form submit ───────────────────────────────────────────────────────────────
form.addEventListener('submit', e => {
  e.preventDefault();
  const monthly  = Math.max(50, parseFloat(document.getElementById('monthlyAmount').value) || 100);
  const numStocks = parseInt(document.getElementById('numStocks').value, 10);
  buildPortfolio(monthly, numStocks, selectedStrategy, selectedTF);
});

// ── Core portfolio builder ────────────────────────────────────────────────────
function buildPortfolio(monthly, numStocks, strategy, years) {
  // 1. Filter and sort stocks for this strategy
  const pool = STOCKS
    .filter(s => s.weight[strategy] > 0)
    .sort((a, b) => b.weight[strategy] - a.weight[strategy])
    .slice(0, numStocks);

  // 2. Normalize allocations to 100%
  const rawTotal = pool.reduce((sum, s) => sum + s.weight[strategy], 0);
  const stocks = pool.map(s => ({
    ...s,
    pct: Math.round((s.weight[strategy] / rawTotal) * 1000) / 10,
  }));
  // Ensure exact 100% (fix rounding)
  const pctTotal = stocks.reduce((sum, s) => sum + s.pct, 0);
  if (stocks.length) stocks[0].pct += Math.round((100 - pctTotal) * 10) / 10;

  // 3. Calculate monthly dollar amounts
  stocks.forEach((s, i) => {
    s.monthly = Math.round((s.pct / 100) * monthly * 100) / 100;
    s.color   = COLORS[i % COLORS.length];
  });

  // 4. Projection math (compound monthly contributions)
  const r          = RETURN_ASSUMPTIONS[strategy];
  const months     = years * 12;
  const monthlyR   = r / 12;
  const futureValue = monthly * ((Math.pow(1 + monthlyR, months) - 1) / monthlyR);
  const totalContrib = monthly * months;
  const totalGain    = futureValue - totalContrib;

  // 5. Render
  renderResults({ stocks, monthly, strategy, years, futureValue, totalContrib, totalGain });
}

// ── Render results ────────────────────────────────────────────────────────────
function renderResults({ stocks, monthly, strategy, years, futureValue, totalContrib, totalGain }) {
  // Summary bar
  document.getElementById('resultsSummary').innerHTML =
    `<strong>$${fmt(monthly)}/mo</strong> &bull; ${STRATEGY_LABELS[strategy]} &bull; ${years}-year horizon &bull; ${stocks.length} stocks`;

  // Projection banner
  document.getElementById('projectionBanner').innerHTML = `
    <div class="proj-item">
      <div class="proj-label">Monthly Investment</div>
      <div class="proj-value accent">$${fmt(monthly)}</div>
    </div>
    <div class="proj-item">
      <div class="proj-label">Total Contributed (${years}yr)</div>
      <div class="proj-value accent">$${fmt(Math.round(totalContrib))}</div>
    </div>
    <div class="proj-item">
      <div class="proj-label">Projected Value</div>
      <div class="proj-value">$${fmt(Math.round(futureValue))}</div>
    </div>
    <div class="proj-item">
      <div class="proj-label">Estimated Gain</div>
      <div class="proj-value">$${fmt(Math.round(totalGain))}</div>
    </div>
    <div class="proj-item">
      <div class="proj-label">Assumed Return</div>
      <div class="proj-value warn">${(RETURN_ASSUMPTIONS[strategy] * 100).toFixed(0)}%/yr</div>
    </div>
  `;

  // Donut chart
  renderDonut(stocks, monthly);

  // Legend
  const legend = document.getElementById('legendWrapper');
  legend.innerHTML = stocks.map(s => `
    <div class="legend-item">
      <div class="legend-dot" style="background:${s.color}"></div>
      <span class="legend-ticker">${s.ticker}</span>
      <span class="legend-name">${s.name}</span>
      <span class="legend-pct">${s.pct}%</span>
    </div>
  `).join('');

  // Sector row
  const sectorMap = {};
  stocks.forEach(s => {
    sectorMap[s.sector] = (sectorMap[s.sector] || 0) + s.pct;
  });
  const sr = document.getElementById('sectorRow');
  sr.innerHTML = Object.entries(sectorMap)
    .sort((a, b) => b[1] - a[1])
    .map(([sector, pct]) => {
      const sc = sectorStyle(sector);
      return `<div class="sector-chip" style="background:${sc.bg};border-color:${sc.border};color:${sc.text}">${sector} ${Math.round(pct)}%</div>`;
    }).join('');

  // Stock cards
  const grid = document.getElementById('stockGrid');
  grid.innerHTML = stocks.map(s => {
    const sc  = sectorStyle(s.sector);
    const yoyUp = s.metrics.yoy.startsWith('+');
    return `
      <div class="stock-card">
        <div style="background:${s.color}" class="card-top-bar" aria-hidden="true" style="position:absolute;top:0;left:0;right:0;height:3px;background:${s.color};border-radius:12px 12px 0 0"></div>
        <style>.stock-card:nth-child(${stocks.indexOf(s)+1})::before{background:${s.color}}</style>
        <div class="stock-card-header">
          <div class="stock-ticker-block">
            <span class="stock-ticker">${s.ticker}</span>
            <span class="stock-name">${s.name}</span>
          </div>
          <div class="stock-allocation-badge">
            <span class="badge-pct">${s.pct}%</span>
            <span class="badge-dollar">$${s.monthly.toFixed(2)}/mo</span>
          </div>
        </div>
        <span class="stock-sector-tag" style="background:${sc.bg};border-color:${sc.border};color:${sc.text}">${s.sector}</span>
        <p class="stock-thesis">${s.thesis}</p>
        <div class="stock-metrics">
          <div class="metric-item">
            <div class="metric-label">P/E Ratio</div>
            <div class="metric-value">${s.metrics.pe}</div>
          </div>
          <div class="metric-item">
            <div class="metric-label">Dividend</div>
            <div class="metric-value">${s.metrics.div}</div>
          </div>
          <div class="metric-item">
            <div class="metric-label">Rev YoY</div>
            <div class="metric-value ${yoyUp ? 'up' : 'down'}">${s.metrics.yoy}</div>
          </div>
        </div>
        <div class="alloc-bar-outer">
          <div class="alloc-bar-inner" style="width:${s.pct}%;background:${s.color}"></div>
        </div>
      </div>
    `;
  }).join('');

  // Monthly plan table
  const planRows = stocks.map(s => `
    <tr>
      <td class="td-ticker">${s.ticker}</td>
      <td>${s.name}</td>
      <td class="td-alloc">${s.pct}%</td>
      <td class="td-dollar">$${s.monthly.toFixed(2)}</td>
    </tr>
  `).join('');

  document.getElementById('monthlyPlan').innerHTML = `
    <div class="plan-title">Monthly Allocation Breakdown</div>
    <table class="plan-table">
      <thead>
        <tr>
          <th>Ticker</th>
          <th>Company</th>
          <th>Alloc.</th>
          <th>Monthly $</th>
        </tr>
      </thead>
      <tbody>
        ${planRows}
        <tr style="border-top:2px solid var(--border)">
          <td colspan="2"><strong>Total</strong></td>
          <td><strong>100%</strong></td>
          <td class="td-dollar"><strong>$${fmt(monthly)}</strong></td>
        </tr>
      </tbody>
    </table>
  `;

  // Show results, hide builder
  builderSection.classList.add('hidden');
  resultsSection.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Donut chart (pure canvas, no libs) ───────────────────────────────────────
function renderDonut(stocks, monthly) {
  const canvas = document.getElementById('donutChart');
  const ctx    = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2;
  const outer = W * 0.46;
  const inner = W * 0.30;

  // Animated draw
  let progress = 0;
  if (donutAnimFrame) cancelAnimationFrame(donutAnimFrame);

  function draw(p) {
    ctx.clearRect(0, 0, W, H);
    let start = -Math.PI / 2;
    const total = stocks.reduce((s, x) => s + x.pct, 0);
    stocks.forEach(s => {
      const sweep = (s.pct / total) * 2 * Math.PI * p;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outer, start, start + sweep);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      start += sweep;
    });
    // Donut hole
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, 2 * Math.PI);
    ctx.fillStyle = '#161b22';
    ctx.fill();
    // Gap lines
    start = -Math.PI / 2;
    stocks.forEach(s => {
      const sweep = (s.pct / total) * 2 * Math.PI * p;
      ctx.beginPath();
      ctx.moveTo(cx + inner * Math.cos(start), cy + inner * Math.sin(start));
      ctx.lineTo(cx + outer * Math.cos(start), cy + outer * Math.sin(start));
      ctx.strokeStyle = '#161b22';
      ctx.lineWidth = 2;
      ctx.stroke();
      start += sweep;
    });
  }

  function animate() {
    progress += 0.035;
    if (progress >= 1) { progress = 1; draw(1); return; }
    draw(progress);
    donutAnimFrame = requestAnimationFrame(animate);
  }

  animate();

  // Center label
  document.getElementById('donutCenter').innerHTML = `
    <div class="dc-label">Monthly</div>
    <div class="dc-value">$${fmt(monthly)}</div>
  `;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmt(n) {
  return Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}
