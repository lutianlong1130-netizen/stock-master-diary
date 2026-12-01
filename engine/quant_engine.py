#!/usr/bin/env python3
"""
Zero-dependency US Equity Dual-Momentum + Inverse-Vol + Target-Vol + NoFx Kill-Switch Engine.
Faithfully implements US_Quant_Backtest_V1.ipynb using Python 3.11 standard library only,
fetches real adjusted-close ETF history from Yahoo Finance, computes IS/OOS & 5x5 parameter
heatmap, and fuses latest quant signals with market_regime_tracker.json for 《股神成长日记》.
"""

from __future__ import annotations

import argparse
import datetime
import json
import math
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

CORE_RISKY_TICKERS = ["QQQ", "SPY", "GLD", "TLT"]
EXTENDED_RISKY_TICKERS = ["QQQ", "SPY", "GLD", "TLT", "XLE", "IWM"]
SAFE_TICKER = "SHY"
ALL_FETCH_TICKERS = ["QQQ", "SPY", "GLD", "TLT", "SHY", "XLE", "IWM"]

DEFAULT_CONFIG = {
    "risky_tickers": CORE_RISKY_TICKERS,
    "safe_ticker": SAFE_TICKER,
    "top_k": 2,
    "short_mom": 63,
    "long_mom": 126,
    "vol_window": 60,
    "target_vol": 0.15,
    "kill_switch_dd": 0.10,
    "cooldown_days": 15,
    "fee_rate": 0.001,
    "use_kill_switch": True,
}

# 2015-01-01 00:00:00 UTC
PERIOD_1_2015 = 1420070400


def _sample_mean(xs: list[float]) -> float:
    return sum(xs) / len(xs) if xs else 0.0


def _sample_std(xs: list[float]) -> float:
    n = len(xs)
    if n < 2:
        return 0.0
    m = sum(xs) / n
    var = sum((x - m) ** 2 for x in xs) / (n - 1)
    return math.sqrt(max(0.0, var))


def _sample_cov_matrix(series_list: list[list[float]]) -> list[list[float]]:
    """Compute sample covariance matrix (ddof=1) for list of equal-length columns."""
    k = len(series_list)
    if k == 0:
        return []
    n = len(series_list[0])
    if n < 2:
        return [[0.0] * k for _ in range(k)]
    means = [sum(col) / n for col in series_list]
    cov = [[0.0] * k for _ in range(k)]
    for i in range(k):
        for j in range(i, k):
            s = sum(
                (series_list[i][t] - means[i]) * (series_list[j][t] - means[j])
                for t in range(n)
            ) / (n - 1)
            cov[i][j] = s
            cov[j][i] = s
    return cov


def fetch_yahoo_adjclose(ticker: str, period1: int = PERIOD_1_2015) -> dict[str, float]:
    """Fetch daily adjusted close prices mapped to US market date (YYYY-MM-DD)."""
    period2 = int(time.time()) + 86400
    url = (
        f"https://query1.finance.yahoo.com/v8/finance/chart/{ticker}"
        f"?period1={period1}&period2={period2}&interval=1d&events=div,splits"
    )
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Accept": "application/json",
        },
    )
    last_err: Exception | None = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
            result = payload["chart"]["result"][0]
            timestamps = result.get("timestamp") or []
            indicators = result.get("indicators", {})
            adj_list = None
            if indicators.get("adjclose"):
                adj_list = indicators["adjclose"][0].get("adjclose")
            if not adj_list and indicators.get("quote"):
                adj_list = indicators["quote"][0].get("close")
            if not timestamps or not adj_list:
                raise ValueError(f"Empty Yahoo payload for {ticker}")

            # Map UTC timestamps to US/Eastern standard date (UTC-5) to match trading session date
            us_tz = datetime.timezone(datetime.timedelta(hours=-5))
            out: dict[str, float] = {}
            for ts, val in zip(timestamps, adj_list):
                if val is None or not math.isfinite(float(val)):
                    continue
                dt = datetime.datetime.fromtimestamp(int(ts), tz=us_tz)
                date_str = dt.strftime("%Y-%m-%d")
                out[date_str] = round(float(val), 4)
            return out
        except (urllib.error.URLError, TimeoutError, ValueError, KeyError, json.JSONDecodeError) as exc:
            last_err = exc
            time.sleep(1.0 * (attempt + 1))
    raise RuntimeError(f"Failed to fetch Yahoo Finance data for {ticker}: {last_err}")


def fetch_all_prices(tickers: list[str] = ALL_FETCH_TICKERS) -> dict[str, Any]:
    """Fetch and inner-join daily adjusted close prices across all requested tickers."""
    per_ticker: dict[str, dict[str, float]] = {}
    for idx, t in enumerate(tickers):
        if idx > 0:
            time.sleep(0.25)
        per_ticker[t] = fetch_yahoo_adjclose(t)

    common_dates = sorted(set.intersection(*(set(per_ticker[t].keys()) for t in tickers)))
    if len(common_dates) < 300:
        raise RuntimeError(f"Too few common trading dates across {tickers}: {len(common_dates)}")

    prices_obj = {t: [per_ticker[t][d] for d in common_dates] for t in tickers}
    return {
        "generated_at": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "start_date": common_dates[0],
        "end_date": common_dates[-1],
        "tickers": tickers,
        "dates": common_dates,
        "prices": prices_obj,
    }


def run_quant_backtest(
    prices_data: dict[str, Any],
    risky_tickers: list[str] | None = None,
    safe_ticker: str = SAFE_TICKER,
    top_k: int = 2,
    short_mom: int = 63,
    long_mom: int = 126,
    vol_window: int = 60,
    target_vol: float = 0.15,
    kill_switch_dd: float = 0.10,
    cooldown_days: int = 15,
    fee_rate: float = 0.001,
    use_kill_switch: bool = True,
) -> dict[str, Any]:
    """
    Exact zero-lookahead Dual-Momentum + Inverse-Vol + Target-Vol + NoFx Kill-Switch backtest.
    """
    risky_cols = list(risky_tickers or CORE_RISKY_TICKERS)
    tickers = risky_cols + [safe_ticker]
    n_assets = len(tickers)
    safe_idx = tickers.index(safe_ticker)

    dates: list[str] = prices_data["dates"]
    n_days = len(dates)
    px_by_asset: list[list[float]] = [prices_data["prices"][t] for t in tickers]
    spy_px: list[float] = prices_data["prices"]["SPY"]

    # Daily returns matching pandas pct_change().fillna(0.0)
    daily_ret: list[list[float]] = [[0.0] * n_days for _ in range(n_assets)]
    for a in range(n_assets):
        p = px_by_asset[a]
        r = daily_ret[a]
        for t in range(1, n_days):
            r[t] = (p[t] / p[t - 1] - 1.0) if p[t - 1] > 0 else 0.0

    n_risky = len(risky_cols)
    # Precompute momentum score, annualized rolling vol, SPY SMA50 & 20d momentum
    mom_score: list[list[float | None]] = [[None] * n_days for _ in range(n_risky)]
    ann_vol: list[list[float | None]] = [[None] * n_days for _ in range(n_risky)]
    for a in range(n_risky):
        p = px_by_asset[a]
        r = daily_ret[a]
        ms_arr = mom_score[a]
        av_arr = ann_vol[a]
        for t in range(n_days):
            if t >= long_mom and t >= short_mom:
                m_s = p[t] / p[t - short_mom] - 1.0
                m_l = p[t] / p[t - long_mom] - 1.0
                ms_arr[t] = 0.5 * m_s + 0.5 * m_l
            if t >= vol_window - 1:
                window_r = r[t - vol_window + 1 : t + 1]
                av_arr[t] = _sample_std(window_r) * math.sqrt(252.0)

    spy_sma50: list[float | None] = [None] * n_days
    spy_mom20: list[float | None] = [None] * n_days
    for t in range(n_days):
        if t >= 49:
            spy_sma50[t] = sum(spy_px[t - 49 : t + 1]) / 50.0
        if t >= 20:
            spy_mom20[t] = spy_px[t] / spy_px[t - 20] - 1.0

    is_month_end = [False] * n_days
    for t in range(n_days - 1):
        if dates[t][:7] != dates[t + 1][:7]:
            is_month_end[t] = True
    is_month_end[-1] = True

    start_idx = max(long_mom, vol_window) + 1
    equity = [1.0] * n_days
    weights_hist: list[list[float]] = [[0.0] * n_assets for _ in range(n_days)]
    turnover_hist = [0.0] * n_days
    safety_hist = [False] * n_days

    curr_w = [0.0] * n_assets
    curr_w[safe_idx] = 1.0
    pending_cost = 0.0

    safety_mode = False
    days_in_safety = 0
    kill_switch_triggers = 0
    ks_events: list[dict[str, Any]] = []

    for t in range(start_idx, n_days):
        # Step A: realize today's return using yesterday's locked weights (zero lookahead)
        day_r = [daily_ret[a][t] for a in range(n_assets)]
        port_gross_ret = sum(curr_w[a] * day_r[a] for a in range(n_assets))
        port_net_ret = port_gross_ret - pending_cost
        equity[t] = equity[t - 1] * (1.0 + port_net_ret)
        weights_hist[t] = curr_w[:]
        safety_hist[t] = safety_mode
        pending_cost = 0.0

        # Step B: natural weight drift after close
        drifted = [curr_w[a] * (1.0 + day_r[a]) for a in range(n_assets)]
        drifted_sum = sum(drifted)
        w_after_close = [d / drifted_sum for d in drifted] if drifted_sum > 0 else curr_w[:]

        # Step C: update NoFx Kill Switch (only affects T+1 onward)
        window_start = max(start_idx, t - 60)
        recent_peak = max(equity[window_start : t + 1])
        recent_dd = equity[t] / recent_peak - 1.0

        exited_safety_today = False
        if use_kill_switch:
            if not safety_mode:
                if recent_dd <= -kill_switch_dd:
                    safety_mode = True
                    days_in_safety = 0
                    kill_switch_triggers += 1
                    ks_events.append(
                        {
                            "trigger_date": dates[t],
                            "recent_dd": round(recent_dd, 4),
                            "exit_date": None,
                        }
                    )
            else:
                days_in_safety += 1
                sma50_val = spy_sma50[t]
                mom20_val = spy_mom20[t]
                if (
                    days_in_safety >= cooldown_days
                    and sma50_val is not None
                    and mom20_val is not None
                    and spy_px[t] > sma50_val
                    and mom20_val > 0.0
                ):
                    safety_mode = False
                    exited_safety_today = True
                    if ks_events and ks_events[-1]["exit_date"] is None:
                        ks_events[-1]["exit_date"] = dates[t]
                        ks_events[-1]["days_in_safety"] = days_in_safety

        # Step D: determine T+1 target weights
        next_w = w_after_close[:]
        is_rebalance_day = is_month_end[t] or (t == start_idx) or exited_safety_today

        if safety_mode:
            next_w = [0.0] * n_assets
            next_w[safe_idx] = 1.0
        elif is_rebalance_day:
            candidates: list[tuple[int, float]] = []
            for a in range(n_risky):
                sc = mom_score[a][t]
                vl = ann_vol[a][t]
                if sc is not None and vl is not None and sc > 0.0:
                    candidates.append((a, sc))
            candidates.sort(key=lambda item: item[1], reverse=True)
            selected_indices = [item[0] for item in candidates[:top_k]]

            next_w = [0.0] * n_assets
            if not selected_indices:
                next_w[safe_idx] = 1.0
            else:
                inv_vols = [1.0 / max(ann_vol[a][t] or 0.01, 0.01) for a in selected_indices]
                inv_sum = sum(inv_vols)
                raw_w = [iv / inv_sum for iv in inv_vols]

                cov_start = max(0, t - vol_window)
                cols = [daily_ret[a][cov_start : t + 1] for a in selected_indices]
                sub_cov = _sample_cov_matrix(cols)
                # Annualize by 252 and compute w^T Sigma w
                port_var = 0.0
                for i in range(len(selected_indices)):
                    for j in range(len(selected_indices)):
                        port_var += raw_w[i] * (sub_cov[i][j] * 252.0) * raw_w[j]
                est_port_vol = math.sqrt(max(0.0, port_var))
                scale = min(1.0, target_vol / max(est_port_vol, 0.01))

                allocated = 0.0
                for idx_sel, w_val in zip(selected_indices, raw_w):
                    w_scaled = w_val * scale
                    next_w[idx_sel] = w_scaled
                    allocated += w_scaled
                next_w[safe_idx] = max(0.0, 1.0 - allocated)

        daily_to = 0.5 * sum(abs(next_w[a] - w_after_close[a]) for a in range(n_assets))
        if daily_to > 1e-6:
            turnover_hist[t] = daily_to
            pending_cost = (2.0 * daily_to) * fee_rate
        curr_w = next_w

    valid_dates = dates[start_idx:]
    eq_slice = equity[start_idx:]
    eq_base = eq_slice[0]
    eq_norm = [v / eq_base for v in eq_slice]

    spy_slice = spy_px[start_idx:]
    spy_base = spy_slice[0]
    bench_norm = [v / spy_base for v in spy_slice]

    return {
        "tickers": tickers,
        "dates": valid_dates,
        "equity": eq_norm,
        "benchmark": bench_norm,
        "weights": weights_hist[start_idx:],
        "turnover": turnover_hist[start_idx:],
        "safety_mode": safety_hist[start_idx:],
        "kill_switch_triggers": kill_switch_triggers,
        "kill_switch_events": ks_events,
        "next_day_weights": {tickers[i]: curr_w[i] for i in range(n_assets)},
        "latest_state": {
            "date": dates[-1],
            "safety_mode": safety_mode,
            "days_in_safety": days_in_safety,
            "recent_60d_dd": (
                equity[-1] / max(equity[max(start_idx, n_days - 1 - 60) : n_days]) - 1.0
            ),
            "spy_close": spy_px[-1],
            "spy_sma50": spy_sma50[-1],
            "spy_mom20": spy_mom20[-1],
        },
        "latest_asset_metrics": {
            risky_cols[a]: {
                "price": px_by_asset[a][-1],
                "mom_short": px_by_asset[a][-1] / px_by_asset[a][-1 - short_mom] - 1.0,
                "mom_long": px_by_asset[a][-1] / px_by_asset[a][-1 - long_mom] - 1.0,
                "mom_score": mom_score[a][-1],
                "ann_vol": ann_vol[a][-1],
                "target_weight": curr_w[a],
            }
            for a in range(n_risky)
        },
    }


def calc_metrics(
    dates: list[str],
    eq_series: list[float],
    turnover_series: list[float] | None = None,
    rf: float = 0.02,
) -> dict[str, Any]:
    """Compute institutional metrics matching calc_metrics() in US_Quant_Backtest_V1.ipynb."""
    if len(eq_series) < 2:
        return {
            "total_return": 0.0,
            "cagr": 0.0,
            "ann_vol": 0.0,
            "sharpe": 0.0,
            "sortino": 0.0,
            "max_dd": 0.0,
            "calmar": 0.0,
            "monthly_win_rate": 0.0,
            "ann_turnover": 0.0,
        }

    daily_r = [eq_series[i] / eq_series[i - 1] - 1.0 for i in range(1, len(eq_series))]
    n_years = max(len(daily_r) / 252.0, 1e-6)
    total_ret = eq_series[-1] / eq_series[0] - 1.0
    cagr = (eq_series[-1] / eq_series[0]) ** (1.0 / n_years) - 1.0
    daily_std = _sample_std(daily_r)
    ann_vol = daily_std * math.sqrt(252.0)

    excess_r = [r - rf / 252.0 for r in daily_r]
    sharpe = (_sample_mean(excess_r) / daily_std) * math.sqrt(252.0) if daily_std > 0 else 0.0

    downside = [r for r in daily_r if r < 0.0]
    down_std = _sample_std(downside) * math.sqrt(252.0) if len(downside) > 1 else 1e-6
    sortino = (cagr - rf) / max(down_std, 1e-6)

    peak = eq_series[0]
    max_dd = 0.0
    for v in eq_series:
        if v > peak:
            peak = v
        dd = v / peak - 1.0
        if dd < max_dd:
            max_dd = dd
    calmar = cagr / abs(max_dd) if max_dd < 0.0 else 0.0

    # Monthly returns using last value of each YYYY-MM
    month_last: list[float] = []
    for i, d in enumerate(dates):
        if i == len(dates) - 1 or d[:7] != dates[i + 1][:7]:
            month_last.append(eq_series[i])
    monthly_r = [
        month_last[i] / month_last[i - 1] - 1.0 for i in range(1, len(month_last))
    ]
    win_rate = (sum(1 for r in monthly_r if r > 0.0) / len(monthly_r)) if monthly_r else 0.0

    ann_turnover = (sum(turnover_series) / n_years) if turnover_series is not None else 0.0

    return {
        "total_return": round(total_ret, 6),
        "cagr": round(cagr, 6),
        "ann_vol": round(ann_vol, 6),
        "sharpe": round(sharpe, 4),
        "sortino": round(sortino, 4),
        "max_dd": round(max_dd, 6),
        "calmar": round(calmar, 4),
        "monthly_win_rate": round(win_rate, 4),
        "ann_turnover": round(ann_turnover, 4),
    }


def _slice_by_date(
    res: dict[str, Any], start_date: str | None = None, end_date: str | None = None
) -> tuple[list[str], list[float], list[float], list[float]]:
    dates = res["dates"]
    eq = res["equity"]
    bench = res["benchmark"]
    to = res["turnover"]
    indices = [
        i
        for i, d in enumerate(dates)
        if (start_date is None or d >= start_date) and (end_date is None or d <= end_date)
    ]
    return (
        [dates[i] for i in indices],
        [eq[i] for i in indices],
        [bench[i] for i in indices],
        [to[i] for i in indices],
    )


def build_fused_committee_prompt(
    res: dict[str, Any], tracker: dict[str, Any] | None
) -> str:
    """Build 4-Role AI Risk Committee prompt fusing quant weights + 股神成长日记 macro regime."""
    latest_date = res["latest_state"]["date"]
    safety_mode = res["latest_state"]["safety_mode"]
    recent_dd = res["latest_state"]["recent_60d_dd"]
    next_w = res["next_day_weights"]
    weights_str = ", ".join(
        f"{k}: {v:.1%}" for k, v in next_w.items() if v > 0.005
    )

    lines = []
    for ticker, info in res["latest_asset_metrics"].items():
        lines.append(
            f"- {ticker}: 3M={info['mom_short']:+.2%}, 6M={info['mom_long']:+.2%}, "
            f"复合得分={info['mom_score']:+.2%}, 60日波动={info['ann_vol']:.2%}, "
            f"目标仓位={info['target_weight']:.1%}"
        )
    lines.append(f"- SHY (短债现金避险): 目标仓位={next_w.get(SAFE_TICKER, 0.0):.1%}")
    signal_block = "\n".join(lines)

    macro_block = "（未读取到宏观档案）"
    if tracker:
        reg = tracker.get("current_regime", {})
        anchors = reg.get("macro_anchors", {})
        macro_block = (
            f"- 宏观周期定位：{reg.get('label', '未知')}\n"
            f"- 风险偏好信号：{reg.get('risk_appetite', '未知')}\n"
            f"- 10Y 美债锚：{anchors.get('us10y', '暂缺')} | 美元 DXY：{anchors.get('dxy', '暂缺')} | "
            f"VIX：{anchors.get('vix', '暂缺')}\n"
            f"- 美联储定价：{anchors.get('fed_pricing', '暂缺')}"
        )

    status_text = (
        f"⚠️ 触发安全观察模式（100% {SAFE_TICKER} 避险，已持续 {res['latest_state']['days_in_safety']} 天）"
        if safety_mode
        else f"🟢 正常运行模式（60日滚动回撤 {recent_dd:.2%}，距 -10.0% 熔断线缓冲 {0.10 + recent_dd:.2%}）"
    )

    return f"""请你参考 GitHub 高星多智能体框架（TradingAgents 与 ai-hedge-fund）的投研委员会架构，将我的【纯数学量化模型输出】与【《股神成长日记》宏观预期差档案】交叉审议（仅做学习与风险研究，不构成投资建议）：

【一、量化系统最新状态 | 美东收盘：{latest_date}】
- 熔断器状态：{status_text}
- 策略最新目标权重：{weights_str}
- 各标的量化打分与反波动率控仓明细：
{signal_block}

【二、《股神成长日记》最新宏观环境】
{macro_block}

请分别扮演以下 4 位角色依次发言（拒绝客套，直指要害）：
1. 【宏观与多头分析师 Bull Agent】：结合 10Y 美债、美元 DXY 与当前主线动量，解释为什么当前量化模型选出的强势资产具备延续性？
2. 【空头质疑者 Bear Agent】：狠狠挑刺！如果当前股指与 VIX 出现背离或 10Y 美债破 5.0%，当前重仓资产有哪些拥挤交易或利率久期地雷？
3. 【量化风控官 Risk Manager】：评估股/债/金相关性变化（例如高通胀期股债同时下跌导致 TLT 失去对冲作用），如果未来两周突发流动性冲击，哪些点位或指标跌破就证明动量滞后、必须提前减仓？
4. 【基金经理 Fund Manager 总结】：综合量化权重与宏观预期差，给我一份 3 条可执行的模拟盘观察清单与证伪红线记录要点。"""


def build_quant_snapshot(
    prices_data: dict[str, Any], tracker: dict[str, Any] | None = None
) -> dict[str, Any]:
    """Run full V1 backtest, no-KS control, IS/OOS blind test, 5x5 heatmap, and latest signals."""
    res = run_quant_backtest(prices_data, use_kill_switch=True)
    res_no_ks = run_quant_backtest(prices_data, use_kill_switch=False)

    metrics_full = calc_metrics(res["dates"], res["equity"], res["turnover"])
    metrics_no_ks = calc_metrics(res_no_ks["dates"], res_no_ks["equity"], res_no_ks["turnover"])
    metrics_spy = calc_metrics(res["dates"], res["benchmark"], None)

    # In-Sample (<= 2021-12-31) vs Out-of-Sample (>= 2022-01-01)
    d_in, eq_in, b_in, to_in = _slice_by_date(res, end_date="2021-12-31")
    d_out, eq_out, b_out, to_out = _slice_by_date(res, start_date="2022-01-01")
    oos_summary = {
        "split_date": "2022-01-01",
        "in_sample": {
            "range": f"{d_in[0]} ~ {d_in[-1]}",
            "strategy": calc_metrics(d_in, eq_in, to_in),
            "spy": calc_metrics(d_in, b_in, None),
        },
        "out_of_sample": {
            "range": f"{d_out[0]} ~ {d_out[-1]}",
            "strategy": calc_metrics(d_out, eq_out, to_out),
            "spy": calc_metrics(d_out, b_out, None),
        },
    }

    # 5x5 VectorBT-style parameter plateau heatmap
    long_mom_grid = [84, 105, 126, 168, 210]
    ks_dd_grid = [0.06, 0.08, 0.10, 0.12, 0.15]
    heatmap_cells: list[dict[str, Any]] = []
    for lm in long_mom_grid:
        sm = max(21, lm // 2)
        for ks in ks_dd_grid:
            tmp = run_quant_backtest(
                prices_data,
                short_mom=sm,
                long_mom=lm,
                kill_switch_dd=ks,
                use_kill_switch=True,
            )
            m = calc_metrics(tmp["dates"], tmp["equity"], tmp["turnover"])
            heatmap_cells.append(
                {
                    "long_mom": lm,
                    "short_mom": sm,
                    "kill_switch_dd": ks,
                    "sharpe": m["sharpe"],
                    "cagr": m["cagr"],
                    "max_dd": m["max_dd"],
                    "calmar": m["calmar"],
                    "kill_switch_triggers": tmp["kill_switch_triggers"],
                }
            )

    # Compact asset signal list sorted by composite score
    asset_signals = []
    for ticker, info in res["latest_asset_metrics"].items():
        w = info["target_weight"]
        sc = info["mom_score"]
        if res["latest_state"]["safety_mode"]:
            reason = "熔断避险触发，暂停进攻"
        elif sc is not None and sc <= 0:
            reason = "绝对动量 <= 0，被滤网拦截"
        elif w > 0.005:
            reason = "动量前 2 名 + 反波动率配置入选"
        else:
            reason = "动量为正但排名未进 Top 2"

        asset_signals.append(
            {
                "ticker": ticker,
                "price": round(info["price"], 2),
                "mom_3m": round(info["mom_short"], 6),
                "mom_6m": round(info["mom_long"], 6),
                "mom_score": round(sc or 0.0, 6),
                "ann_vol": round(info["ann_vol"] or 0.0, 6),
                "target_weight": round(w, 6),
                "selected": w > 0.005,
                "reason": reason,
            }
        )
    asset_signals.sort(key=lambda x: x["mom_score"], reverse=True)

    # Drawdown & monthly return series for summary diagnostics
    dd_strategy = []
    peak_s = 1.0
    for v in res["equity"]:
        peak_s = max(peak_s, v)
        dd_strategy.append(round(v / peak_s - 1.0, 5))

    dd_bench = []
    peak_b = 1.0
    for v in res["benchmark"]:
        peak_b = max(peak_b, v)
        dd_bench.append(round(v / peak_b - 1.0, 5))

    prompt_text = build_fused_committee_prompt(res, tracker)

    return {
        "generated_at": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "data_range": {
            "fetch_start": prices_data["start_date"],
            "backtest_start": res["dates"][0],
            "end_date": res["dates"][-1],
            "total_fetch_days": len(prices_data["dates"]),
            "backtest_days": len(res["dates"]),
        },
        "default_config": DEFAULT_CONFIG,
        "summary_metrics": {
            "strategy": metrics_full,
            "no_kill_switch": metrics_no_ks,
            "spy_benchmark": metrics_spy,
        },
        "kill_switch_stats": {
            "triggers": res["kill_switch_triggers"],
            "safety_days": sum(1 for x in res["safety_mode"] if x),
            "safety_ratio": round(
                sum(1 for x in res["safety_mode"] if x) / max(1, len(res["safety_mode"])),
                4,
            ),
            "events": res["kill_switch_events"],
        },
        "oos_validation": oos_summary,
        "heatmap": {
            "long_mom_grid": long_mom_grid,
            "ks_dd_grid": ks_dd_grid,
            "cells": heatmap_cells,
        },
        "latest_signal": {
            "date": res["latest_state"]["date"],
            "safety_mode": res["latest_state"]["safety_mode"],
            "days_in_safety": res["latest_state"]["days_in_safety"],
            "recent_60d_dd": round(res["latest_state"]["recent_60d_dd"], 6),
            "distance_to_kill_switch": round(
                DEFAULT_CONFIG["kill_switch_dd"] + res["latest_state"]["recent_60d_dd"], 6
            ),
            "spy_close": round(res["latest_state"]["spy_close"], 2),
            "spy_sma50": round(res["latest_state"]["spy_sma50"] or 0.0, 2),
            "spy_mom20": round(res["latest_state"]["spy_mom20"] or 0.0, 6),
            "next_day_weights": {k: round(v, 6) for k, v in res["next_day_weights"].items()},
            "assets": asset_signals,
        },
        "series": {
            "dates": res["dates"],
            "tickers": res["tickers"],
            "equity": [round(v, 5) for v in res["equity"]],
            "no_ks_equity": [round(v, 5) for v in res_no_ks["equity"]],
            "benchmark": [round(v, 5) for v in res["benchmark"]],
            "drawdown": dd_strategy,
            "benchmark_drawdown": dd_bench,
            "safety_mode": res["safety_mode"],
            "weights": [[round(w, 4) for w in row] for row in res["weights"]],
        },
        "ai_committee_prompt": prompt_text,
    }


def _fmt_pct(v: float) -> str:
    return f"{v * 100:+.2f}%"


def print_cli_report(snapshot: dict[str, Any]) -> None:
    dr = snapshot["data_range"]
    sm = snapshot["summary_metrics"]
    ks = snapshot["kill_switch_stats"]
    sig = snapshot["latest_signal"]

    print(
        f"\n================ 个人量化系统 V1 实盘体检 ({dr['backtest_start']} ~ {dr['end_date']}, {dr['backtest_days']} 交易日) ================"
    )
    header = f"{'指标':<18} {'完整版(含熔断)':>14} {'无熔断对照':>14} {'SPY基准':>14}"
    print(header)
    print("-" * len(header))
    rows = [
        ("总收益 TotalRet", "total_return", "pct"),
        ("年化收益 CAGR", "cagr", "pct"),
        ("年化波动 AnnVol", "ann_vol", "pct"),
        ("夏普比率 Sharpe", "sharpe", "num"),
        ("索提诺 Sortino", "sortino", "num"),
        ("最大回撤 MaxDD", "max_dd", "pct"),
        ("卡玛比率 Calmar", "calmar", "num"),
        ("月胜率 WinRate", "monthly_win_rate", "pct"),
        ("年换手 Turnover", "ann_turnover", "pct"),
    ]
    for label, key, kind in rows:
        vals = []
        for col in ("strategy", "no_kill_switch", "spy_benchmark"):
            v = sm[col][key]
            vals.append(f"{v * 100:.2f}%" if kind == "pct" else f"{v:.2f}")
        print(f"{label:<18} {vals[0]:>14} {vals[1]:>14} {vals[2]:>14}")

    print(
        f"\n[Kill Switch] 触发 {ks['triggers']} 次 | 避险 {ks['safety_days']} 天 ({ks['safety_ratio'] * 100:.1f}%)"
    )
    oos = snapshot["oos_validation"]
    print(
        f"[IS 2015-2021] 策略 Sharpe={oos['in_sample']['strategy']['sharpe']:.2f}, MaxDD={oos['in_sample']['strategy']['max_dd']*100:.2f}% | "
        f"SPY Sharpe={oos['in_sample']['spy']['sharpe']:.2f}, MaxDD={oos['in_sample']['spy']['max_dd']*100:.2f}%"
    )
    print(
        f"[OOS 2022-至今] 策略 Sharpe={oos['out_of_sample']['strategy']['sharpe']:.2f}, MaxDD={oos['out_of_sample']['strategy']['max_dd']*100:.2f}% | "
        f"SPY Sharpe={oos['out_of_sample']['spy']['sharpe']:.2f}, MaxDD={oos['out_of_sample']['spy']['max_dd']*100:.2f}%"
    )
    print(
        f"\n[最新信号 {sig['date']}] 状态: {'⚠️ 熔断避险中' if sig['safety_mode'] else '🟢 正常运行'} | "
        f"60日回撤: {sig['recent_60d_dd']*100:.2f}% | 距熔断线缓冲: {sig['distance_to_kill_switch']*100:.2f}%"
    )
    for a in sig["assets"]:
        print(
            f"  - {a['ticker']:<4} 3M={_fmt_pct(a['mom_3m'])} 6M={_fmt_pct(a['mom_6m'])} "
            f"得分={_fmt_pct(a['mom_score'])} 波动={a['ann_vol']*100:.2f}% -> 目标仓位={a['target_weight']*100:.1f}% ({a['reason']})"
        )
    print(f"  - SHY  目标仓位={sig['next_day_weights'].get('SHY', 0)*100:.1f}%")


def main() -> int:
    parser = argparse.ArgumentParser(description="US Equity Quant Backtest & Signal Engine")
    parser.add_argument(
        "--offline",
        action="store_true",
        help="Reuse cached data/quant/prices_daily.json instead of fetching Yahoo Finance",
    )
    args = parser.parse_args()

    base_dir = Path(__file__).resolve().parent.parent
    quant_dir = base_dir / "data" / "quant"
    quant_dir.mkdir(parents=True, exist_ok=True)
    prices_path = quant_dir / "prices_daily.json"
    snapshot_path = quant_dir / "quant_snapshot.json"
    prompt_path = quant_dir / "latest_ai_committee_prompt.txt"
    tracker_path = base_dir / "engine" / "market_regime_tracker.json"

    if args.offline:
        if not prices_path.exists():
            print("[error] --offline specified but data/quant/prices_daily.json does not exist.", file=sys.stderr)
            return 1
        prices_data = json.loads(prices_path.read_text(encoding="utf-8"))
    else:
        print("[quant] Fetching 2015-present adjusted close prices from Yahoo Finance...")
        prices_data = fetch_all_prices(ALL_FETCH_TICKERS)
        prices_path.write_text(
            json.dumps(prices_data, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )
        print(
            f"[quant] Saved {len(prices_data['dates'])} trading days "
            f"({prices_data['start_date']} ~ {prices_data['end_date']}) to {prices_path}"
        )

    tracker = (
        json.loads(tracker_path.read_text(encoding="utf-8"))
        if tracker_path.exists()
        else None
    )
    snapshot = build_quant_snapshot(prices_data, tracker)

    snapshot_path.write_text(
        json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    prompt_path.write_text(snapshot["ai_committee_prompt"], encoding="utf-8")

    print_cli_report(snapshot)
    print(f"\n[quant] Snapshot saved to {snapshot_path}")
    print(f"[quant] AI committee prompt saved to {prompt_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
