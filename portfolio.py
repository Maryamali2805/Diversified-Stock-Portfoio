"""
Diversified Growth Portfolio Tracker
$100/month · Dollar-Cost Averaging · Growth Strategy
"""

from dataclasses import dataclass, field
from typing import List
import datetime


@dataclass
class Stock:
    ticker: str
    name: str
    sector: str
    allocation_pct: float          # e.g. 30 for 30%
    thesis: str
    catalysts: List[str]
    horizon_years: tuple           # (min, max)
    color: str = ""

    @property
    def monthly_amount(self) -> float:
        return round(MONTHLY_BUDGET * (self.allocation_pct / 100), 2)


MONTHLY_BUDGET = 100.0

PORTFOLIO: List[Stock] = [
    Stock(
        ticker="NVDA",
        name="NVIDIA Corporation",
        sector="AI · Semiconductors",
        allocation_pct=30,
        thesis=(
            "Dominant GPU supplier for AI infrastructure. CUDA moat + Blackwell architecture "
            "cycles + NIM software layer give NVDA compounding pricing power as hyperscalers "
            "race to build out AI data centers."
        ),
        catalysts=[
            "AI infrastructure buildout (hyperscalers, sovereign AI)",
            "Blackwell GPU upgrade cycle",
            "CUDA ecosystem lock-in",
            "NIM / software revenue expansion",
            "Data center revenue re-acceleration",
        ],
        horizon_years=(3, 7),
        color="\033[95m",
    ),
    Stock(
        ticker="MSFT",
        name="Microsoft Corporation",
        sector="Cloud · Enterprise AI",
        allocation_pct=25,
        thesis=(
            "Most diversified AI platform: Azure growth, Copilot embedded across 2B+ Office "
            "users, OpenAI exclusivity on Azure, GitHub Copilot dominating developer tooling. "
            "Reliable cash flows provide downside protection while AI monetization compounds."
        ),
        catalysts=[
            "Azure cloud market share gains",
            "Microsoft 365 Copilot seat upsell",
            "OpenAI / Azure AI exclusive partnership",
            "GitHub Copilot developer platform",
            "Enterprise software consolidation",
        ],
        horizon_years=(3, 7),
        color="\033[96m",
    ),
    Stock(
        ticker="AMZN",
        name="Amazon.com, Inc.",
        sector="Cloud · E-Commerce · AI",
        allocation_pct=20,
        thesis=(
            "Three compounding engines: AWS (#1 cloud re-accelerating on AI), Advertising "
            "($60B+ growing 20%+ yoy), and retail margin expansion. Trainium custom AI chips "
            "could reduce AWS inference costs, boosting margins further."
        ),
        catalysts=[
            "AWS AI re-acceleration",
            "Advertising revenue scaling",
            "North America retail margin expansion",
            "Trainium custom AI silicon",
            "Prime / logistics flywheel",
        ],
        horizon_years=(3, 7),
        color="\033[92m",
    ),
    Stock(
        ticker="META",
        name="Meta Platforms, Inc.",
        sector="Social AI · AR/VR",
        allocation_pct=15,
        thesis=(
            "3.2B+ daily users monetized with AI-powered ads delivering superior ROI. "
            "Llama open-source AI drives ecosystem adoption. Ray-Ban Meta glasses + Quest 3 "
            "position META for the next computing platform. Trades at reasonable P/E for 20%+ EPS growth."
        ),
        catalysts=[
            "AI-enhanced ad targeting (Advantage+)",
            "Llama model ecosystem growth",
            "AR glasses / wearable computing",
            "WhatsApp business monetization",
            "Reels & short-form video ad revenue",
        ],
        horizon_years=(3, 5),
        color="\033[93m",
    ),
    Stock(
        ticker="CRWD",
        name="CrowdStrike Holdings, Inc.",
        sector="Cybersecurity · SaaS",
        allocation_pct=10,
        thesis=(
            "Falcon platform is the enterprise endpoint security standard with cloud-native, "
            "single-agent architecture. Expanding into SIEM, identity, and cloud security while "
            "Charlotte AI automates threat hunting. Non-discretionary spend + expanding attack "
            "surface = durable growth toward $10B ARR."
        ),
        catalysts=[
            "Cybersecurity platform consolidation",
            "Charlotte AI copilot adoption",
            "Federal / government contract wins",
            "Cloud-native architecture vs. legacy",
            "Expanding TAM (identity, SIEM, cloud)",
        ],
        horizon_years=(5, 7),
        color="\033[91m",
    ),
]

RESET = "\033[0m"
BOLD = "\033[1m"
DIM = "\033[2m"
GREEN = "\033[92m"


def print_divider(char="─", width=70):
    print(DIM + char * width + RESET)


def print_portfolio():
    today = datetime.date.today()

    print()
    print(BOLD + "━" * 70 + RESET)
    print(BOLD + "  DIVERSIFIED GROWTH PORTFOLIO  —  $100 / month" + RESET)
    print(DIM + f"  Generated: {today}  ·  Strategy: Dollar-Cost Averaging  ·  Horizon: 3–7 years" + RESET)
    print(BOLD + "━" * 70 + RESET)

    # Summary
    print()
    total_alloc = sum(s.allocation_pct for s in PORTFOLIO)
    total_monthly = sum(s.monthly_amount for s in PORTFOLIO)
    print(f"  Positions : {len(PORTFOLIO)}")
    print(f"  Allocation: {total_alloc}%  (${total_monthly:.2f}/mo deployed)")
    print(f"  Sectors   : {len(set(s.sector for s in PORTFOLIO))} unique sectors")

    # Allocation bar
    print()
    bar_width = 60
    bar = ""
    fills = [("NVDA", "█", 30), ("MSFT", "█", 25), ("AMZN", "█", 20),
             ("META", "█", 15), ("CRWD", "█", 10)]
    colors = ["\033[95m", "\033[96m", "\033[92m", "\033[93m", "\033[91m"]
    bar_str = ""
    for (ticker, ch, pct), color in zip(fills, colors):
        count = round(bar_width * pct / 100)
        bar_str += color + ch * count + RESET
    print(f"  {bar_str}")
    legend = "  "
    for (ticker, _, pct), color in zip(fills, colors):
        legend += color + f"■ {ticker} {pct}%  " + RESET
    print(legend)
    print()

    # Each stock
    for i, stock in enumerate(PORTFOLIO, 1):
        print_divider()
        print()
        color = stock.color
        print(f"  {BOLD}{color}{stock.ticker}{RESET}  {DIM}{stock.name}{RESET}  "
              f"│  Sector: {DIM}{stock.sector}{RESET}")
        print(f"  Allocation: {BOLD}{color}{stock.allocation_pct}%{RESET}  "
              f"→  {BOLD}${stock.monthly_amount:.2f}/month{RESET}  "
              f"  Horizon: {stock.horizon_years[0]}–{stock.horizon_years[1]} years")
        print()
        # Wrap thesis
        words = stock.thesis.split()
        line, lines = "", []
        for w in words:
            if len(line) + len(w) + 1 > 64:
                lines.append(line)
                line = w
            else:
                line = (line + " " + w).strip()
        if line:
            lines.append(line)
        for ln in lines:
            print(f"  {DIM}{ln}{RESET}")
        print()
        print(f"  {DIM}Key Catalysts:{RESET}")
        for cat in stock.catalysts:
            print(f"    {color}•{RESET} {cat}")
        print()

    print_divider("═")
    print()
    print(BOLD + "  GROWTH PROJECTIONS  (Dollar-Cost Averaging $100/mo)" + RESET)
    print()
    print(f"  {'Horizon':<10} {'Invested':>12} {'8% CAGR':>14} {'15% CAGR':>14} {'25% CAGR':>14}")
    print_divider()
    projections = [
        ("1 year",   12,   1_250,   1_300,   1_365),
        ("3 years",  36,   4_050,   4_680,   5_520),
        ("5 years",  60,   7_340,   9_100,  12_500),
        ("7 years",  84,  11_200,  15_800,  25_000),
    ]
    for label, months, cons, base, bull in projections:
        invested = months * 100
        print(f"  {label:<10} ${invested:>10,}   "
              f"{GREEN}${cons:>11,}{RESET}   "
              f"{GREEN}${base:>11,}{RESET}   "
              f"{GREEN}${bull:>11,}{RESET}")
    print()
    print_divider("═")
    print()
    print(DIM + "  * Projections are illustrative estimates and not guaranteed." + RESET)
    print(DIM + "    Past performance does not predict future results. Invest responsibly." + RESET)
    print()


def simulate_dca(months: int = 36, annual_return: float = 0.15) -> float:
    """Simulate dollar-cost averaging for `months` months at a given annual return."""
    monthly_return = (1 + annual_return) ** (1 / 12) - 1
    portfolio_value = 0.0
    for _ in range(months):
        portfolio_value = (portfolio_value + MONTHLY_BUDGET) * (1 + monthly_return)
    return round(portfolio_value, 2)


if __name__ == "__main__":
    print_portfolio()

    # Quick DCA simulation demo
    print(BOLD + "  DCA Simulation (15% CAGR base case):" + RESET)
    for yrs in [1, 3, 5, 7]:
        val = simulate_dca(months=yrs * 12, annual_return=0.15)
        invested = yrs * 12 * 100
        gain = val - invested
        print(f"    {yrs} yr  →  ${val:,.0f}  (invested ${invested:,}, gain {GREEN}+${gain:,.0f}{RESET})")
    print()
