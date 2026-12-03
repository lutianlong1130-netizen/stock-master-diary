#!/usr/bin/env python3
"""
Investment-Bank / Magazine-Grade Daily US Stock Briefing Renderer
Generates 4 crisp vector SVG charts + editorial HTML + A4 PDF via headless Edge.
Zero third-party Python packages required (pure Python 3 stdlib).
"""

import html
import json
import os
import subprocess
import sys
from pathlib import Path

EDGE_PATHS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]

NAVY = "#0F243E"
NAVY_MID = "#1E3A5F"
GOLD = "#B5852A"
GOLD_SOFT = "#F6EFE0"
IVORY = "#FAF8F4"
WHITE = "#FFFFFF"
INK = "#162231"
MUTED = "#5C6B7A"
BORDER = "#E2DACD"
GREEN = "#0D7A5F"
GREEN_SOFT = "#E7F5F0"
RED = "#B83227"
RED_SOFT = "#FCECEB"
BLUE = "#235789"
BLUE_SOFT = "#EAF1F8"
AMBER = "#C27D1A"
AMBER_SOFT = "#FDF4E3"


def esc(val) -> str:
    return html.escape(str(val if val is not None else ""))


def parse_pct(val) -> float:
    if isinstance(val, (int, float)):
        return float(val)
    s = str(val).replace("%", "").replace("+", "").replace("约", "").strip()
    try:
        return float(s)
    except ValueError:
        return 0.0


def fmt_pct(v: float, raw: str = "") -> str:
    if raw and ("暂缺" in raw or "bps" in raw.lower()):
        return raw
    sign = "+" if v > 0 else ""
    return f"{sign}{v:.2f}%"


def build_chart1_cross_asset(data: dict) -> str:
    equities = data.get("chart1_equities", [])
    macros = data.get("chart1_macros", [])
    regime_note = data.get("regime_short", "高利率再定价 × 结构分化")

    w, h = 920, 340
    left_x, left_w = 18, 495
    vals = [abs(parse_pct(item.get("pct", 0))) for item in equities] or [1.0]
    max_abs = max(max(vals), 1.5) * 1.18

    label_w = 112
    price_w = 88
    bar_left = left_x + label_w + price_w
    bar_right = left_x + left_w - 64
    bar_span = bar_right - bar_left
    has_neg = any(parse_pct(item.get("pct", 0)) < 0 for item in equities)
    zero_x = bar_left + (bar_span * 0.36 if has_neg else 8)

    rows_svg = []
    n = max(len(equities), 1)
    top_y = 66
    row_h = min(34, int(238 / n))

    rows_svg.append(
        f'<line x1="{zero_x:.1f}" y1="{top_y - 10}" x2="{zero_x:.1f}" y2="{top_y + n * row_h + 4}" '
        f'stroke="{NAVY}" stroke-width="1.2" opacity="0.45"/>'
    )

    for idx, item in enumerate(equities):
        y = top_y + idx * row_h
        cy = y + row_h * 0.5
        pct = parse_pct(item.get("pct", 0))
        color = GREEN if pct >= 0 else RED
        if pct >= 0:
            avail = bar_right - zero_x
            bw = max(3.0, (abs(pct) / max_abs) * avail)
            bx = zero_x
            tx = bx + bw + 6
            anchor = "start"
        else:
            avail = zero_x - bar_left
            bw = max(3.0, (abs(pct) / max_abs) * avail)
            bx = zero_x - bw
            tx = bx - 6
            anchor = "end"

        if idx % 2 == 0:
            rows_svg.append(
                f'<rect x="{left_x + 4}" y="{y + 2}" width="{left_w - 8}" height="{row_h - 4}" '
                f'rx="4" fill="#F5F2EC" opacity="0.7"/>'
            )
        rows_svg.append(
            f'<text x="{left_x + 12}" y="{cy + 4}" font-size="12" font-weight="700" fill="{INK}">{esc(item.get("name"))}</text>'
            f'<text x="{left_x + label_w + price_w - 10}" y="{cy + 4}" font-size="11.5" font-family="Georgia, serif" '
            f'text-anchor="end" fill="{MUTED}">{esc(item.get("value"))}</text>'
            f'<rect x="{bx:.1f}" y="{y + 7}" width="{bw:.1f}" height="{row_h - 14}" rx="3.5" fill="{color}" opacity="0.90"/>'
            f'<text x="{tx:.1f}" y="{cy + 4}" font-size="11.5" font-weight="700" text-anchor="{anchor}" fill="{color}">'
            f'{esc(item.get("pct_label", fmt_pct(pct)))}</text>'
        )

    rx = 532
    rw = 370
    cards_svg = []
    card_w = 178
    card_h = 68
    gap_x, gap_y = 14, 10
    for idx, m in enumerate(macros[:5]):
        if idx < 4:
            col = idx % 2
            row = idx // 2
            cx = rx + col * (card_w + gap_x)
            cy = 58 + row * (card_h + gap_y)
            cw = card_w
        else:
            cx = rx
            cy = 58 + 2 * (card_h + gap_y)
            cw = rw

        tone = m.get("tone", "neutral")
        if tone == "up":
            badge_bg, badge_fg = GREEN_SOFT, GREEN
        elif tone == "down":
            badge_bg, badge_fg = RED_SOFT, RED
        elif tone == "warn":
            badge_bg, badge_fg = AMBER_SOFT, AMBER
        else:
            badge_bg, badge_fg = BLUE_SOFT, BLUE

        cards_svg.append(
            f'<rect x="{cx}" y="{cy}" width="{cw}" height="{card_h}" rx="7" fill="{WHITE}" stroke="{BORDER}" stroke-width="1"/>'
            f'<rect x="{cx}" y="{cy}" width="4" height="{card_h}" rx="2" fill="{badge_fg}"/>'
            f'<text x="{cx + 12}" y="{cy + 18}" font-size="10.4" font-weight="700" fill="{MUTED}">{esc(m.get("name"))}</text>'
            f'<text x="{cx + 12}" y="{cy + 42}" font-size="15.8" font-weight="700" font-family="Georgia, serif" fill="{NAVY}">{esc(m.get("value"))}</text>'
            f'<rect x="{cx + cw - 72}" y="{cy + 25}" width="64" height="19" rx="9.5" fill="{badge_bg}"/>'
            f'<text x="{cx + cw - 40}" y="{cy + 38}" font-size="10" font-weight="700" text-anchor="middle" fill="{badge_fg}">{esc(m.get("change"))}</text>'
            f'<text x="{cx + 12}" y="{cy + 59}" font-size="9.6" fill="{MUTED}">{esc(m.get("note", ""))}</text>'
        )

    ribbon_y = 296
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="100%" style="font-family:'Microsoft YaHei','Segoe UI',sans-serif;">
  <rect x="0" y="0" width="{w}" height="{h}" rx="10" fill="{WHITE}" stroke="{BORDER}" stroke-width="1.2"/>
  <rect x="0" y="0" width="{w}" height="40" rx="10" fill="{NAVY}"/>
  <rect x="0" y="28" width="{w}" height="12" fill="{NAVY}"/>
  <text x="20" y="25" font-size="13.5" font-weight="700" fill="{WHITE}">图 1 · 美股主要指数 / ETF 与跨资产宏观全景仪表</text>
  <text x="{w - 20}" y="25" font-size="11" text-anchor="end" fill="#D4C29A">{esc(data.get("us_trading_day_label", ""))}</text>

  <text x="24" y="57" font-size="11.5" font-weight="700" fill="{NAVY_MID}">核心股指与 ETF 涨跌幅表现</text>
  <line x1="520" y1="50" x2="520" y2="286" stroke="{BORDER}" stroke-width="1" stroke-dasharray="3,3"/>
  <text x="534" y="53" font-size="11.5" font-weight="700" fill="{NAVY_MID}">跨资产定价锚（债 · 汇 · 波动率 · 商品）</text>

  {"".join(rows_svg)}
  {"".join(cards_svg)}

  <rect x="18" y="{ribbon_y}" width="{w - 36}" height="30" rx="6" fill="{GOLD_SOFT}" stroke="#E3D2AA" stroke-width="1"/>
  <text x="32" y="{ribbon_y + 19}" font-size="11.5" font-weight="700" fill="{NAVY}">宏观定价状态：</text>
  <text x="122" y="{ribbon_y + 19}" font-size="11.5" fill="{INK}">{esc(regime_note)}</text>
</svg>'''


def build_chart2_sectors_stocks(data: dict) -> str:
    sectors = data.get("chart2_sectors", [])
    stocks = data.get("chart2_stocks", [])
    w, h = 920, 380

    def render_bar_group(items, x0, width, title, top_y=64, max_h=292, highlight_abs=2.0):
        out = [f'<text x="{x0 + 6}" y="{top_y - 9}" font-size="11.5" font-weight="700" fill="{NAVY_MID}">{esc(title)}</text>']
        if not items:
            return "".join(out)
        vals = [parse_pct(i.get("pct", 0)) for i in items]
        max_pos = max([v for v in vals if v > 0] or [1.0]) * 1.18
        max_neg = abs(min([v for v in vals if v < 0] or [0.0])) * 1.18
        has_neg = max_neg > 0.01

        label_w = 112
        b_left = x0 + label_w
        b_right = x0 + width - 66
        span = b_right - b_left
        if has_neg:
            neg_ratio = max(0.24, min(0.50, max_neg / (max_pos + max_neg)))
            zero_x = b_left + span * neg_ratio
        else:
            zero_x = b_left + 4

        n = len(items)
        row_h = min(28, max_h / max(n, 1))
        out.append(
            f'<line x1="{zero_x:.1f}" y1="{top_y}" x2="{zero_x:.1f}" y2="{top_y + n * row_h + 2}" '
            f'stroke="{NAVY}" stroke-width="1.1" opacity="0.45"/>'
        )

        for idx, it in enumerate(items):
            y = top_y + idx * row_h
            cy = y + row_h * 0.5
            pct = parse_pct(it.get("pct", 0))
            is_big = abs(pct) >= highlight_abs
            color = GREEN if pct >= 0 else RED
            if idx % 2 == 0:
                out.append(
                    f'<rect x="{x0}" y="{y + 1}" width="{width}" height="{row_h - 2}" rx="3" fill="#F6F3ED" opacity="0.7"/>'
                )
            if pct >= 0:
                avail = b_right - zero_x
                bw = max(2.5, (pct / max_pos) * avail)
                bx = zero_x
                tx = bx + bw + 5
                anchor = "start"
            else:
                avail = zero_x - b_left
                bw = max(2.5, (abs(pct) / max_neg) * avail)
                bx = zero_x - bw
                tx = bx - 5
                anchor = "end"

            star = " ★" if is_big else ""
            bar_op = "0.95" if is_big else "0.68"
            out.append(
                f'<text x="{x0 + 6}" y="{cy + 4}" font-size="11" font-weight="{"700" if is_big else "600"}" fill="{INK}">'
                f'{esc(it.get("name"))}{star}</text>'
                f'<rect x="{bx:.1f}" y="{y + 5}" width="{bw:.1f}" height="{max(8, row_h - 10):.1f}" rx="3" fill="{color}" opacity="{bar_op}"/>'
                f'<text x="{tx:.1f}" y="{cy + 4}" font-size="10.8" font-weight="700" text-anchor="{anchor}" fill="{color}">'
                f'{esc(it.get("pct_label", fmt_pct(pct)))}</text>'
            )
        return "".join(out)

    left_svg = render_bar_group(sectors, 18, 412, "标普 500 领涨 vs 滞涨/防御板块", highlight_abs=2.0)
    right_svg = render_bar_group(stocks, 456, 446, "核心自选股 & 阶段强势/异动龙头（★ = 涨跌超 ±2%）", highlight_abs=2.0)

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="100%" style="font-family:'Microsoft YaHei','Segoe UI',sans-serif;">
  <rect x="0" y="0" width="{w}" height="{h}" rx="10" fill="{WHITE}" stroke="{BORDER}" stroke-width="1.2"/>
  <rect x="0" y="0" width="{w}" height="40" rx="10" fill="{NAVY}"/>
  <rect x="0" y="28" width="{w}" height="12" fill="{NAVY}"/>
  <text x="20" y="25" font-size="13.5" font-weight="700" fill="{WHITE}">图 2 · 板块强弱结构与核心自选股 / 阶段龙头多空对比</text>
  <text x="{w - 20}" y="25" font-size="11" text-anchor="end" fill="#D4C29A">★ 标注为高弹性异动标的（|涨跌幅| ≥ 2%）</text>
  <line x1="442" y1="50" x2="442" y2="{h - 14}" stroke="{BORDER}" stroke-width="1" stroke-dasharray="3,3"/>
  {left_svg}
  {right_svg}
</svg>'''


def build_chart3_rrg_rotation(data: dict) -> str:
    themes = data.get("chart3_themes", [])
    w, h = 920, 370
    px, py, pw, ph = 64, 58, 560, 266
    mid_x = px + pw / 2
    mid_y = py + ph / 2

    x_min, x_max = 92.0, 108.0
    y_min, y_max = 93.0, 107.0

    def map_x(v):
        v = max(x_min + 0.5, min(x_max - 0.5, float(v)))
        return px + (v - x_min) / (x_max - x_min) * pw

    def map_y(v):
        v = max(y_min + 0.5, min(y_max - 0.5, float(v)))
        return py + ph - (v - y_min) / (y_max - y_min) * ph

    nodes_svg = []
    legend_svg = []
    palette = [GREEN, GOLD, BLUE, "#7C3AED", "#0E7490", RED]

    bubble_pts = [(map_x(t.get("rs_x", 100)), map_y(t.get("rs_y", 100))) for t in themes]
    placed_labels = []
    for idx, t in enumerate(themes):
        x2, y2 = bubble_pts[idx]
        x1, y1 = map_x(t.get("prev_x", 100)), map_y(t.get("prev_y", 100))
        col = palette[idx % len(palette)]
        nodes_svg.append(
            f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" '
            f'stroke="{col}" stroke-width="2.2" stroke-dasharray="4,3" opacity="0.85" marker-end="url(#arrow-{idx})"/>'
            f'<circle cx="{x1:.1f}" cy="{y1:.1f}" r="4" fill="{WHITE}" stroke="{col}" stroke-width="1.8"/>'
            f'<circle cx="{x2:.1f}" cy="{y2:.1f}" r="9" fill="{col}" opacity="0.92"/>'
            f'<text x="{x2:.1f}" y="{y2 + 3.5:.1f}" font-size="9.5" font-weight="700" text-anchor="middle" fill="{WHITE}">{idx + 1}</text>'
        )
        # Collision-aware label placement avoiding both other labels and bubble centers
        on_right = x2 < px + pw - 135
        lx = x2 + (13 if on_right else -13)
        anchor = "start" if on_right else "end"
        cand_ys = [y2 + 19, y2 - 14, y2 + 34, y2 - 28]
        ly = cand_ys[0]
        for cy_cand in cand_ys:
            if cy_cand < py + 26 or cy_cand > py + ph - 18:
                continue
            hit = False
            for bx, by in bubble_pts:
                # Check approximate text bbox against bubble
                tx0 = lx if on_right else lx - 105
                tx1 = lx + 105 if on_right else lx
                if tx0 - 12 <= bx <= tx1 + 12 and abs(cy_cand - 4 - by) < 16:
                    hit = True
                    break
            for prev_lx, prev_ly in placed_labels:
                if abs(lx - prev_lx) < 115 and abs(cy_cand - prev_ly) < 17:
                    hit = True
                    break
            if not hit:
                ly = cy_cand
                break
        placed_labels.append((lx, ly))
        nodes_svg.append(
            f'<text x="{lx:.1f}" y="{ly:.1f}" font-size="10.2" font-weight="700" text-anchor="{anchor}" fill="{INK}">{esc(t.get("name"))}</text>'
        )

        ly_card = 62 + idx * 45
        legend_svg.append(
            f'<rect x="644" y="{ly_card}" width="258" height="39" rx="6" fill="#FAF8F4" stroke="{BORDER}" stroke-width="1"/>'
            f'<circle cx="660" cy="{ly_card + 19.5}" r="8.5" fill="{col}"/>'
            f'<text x="660" y="{ly_card + 23}" font-size="10" font-weight="700" text-anchor="middle" fill="{WHITE}">{idx + 1}</text>'
            f'<text x="676" y="{ly_card + 16}" font-size="11" font-weight="700" fill="{INK}">{esc(t.get("name"))}</text>'
            f'<text x="676" y="{ly_card + 31}" font-size="9.8" fill="{MUTED}">{esc(t.get("status", ""))}</text>'
        )

    defs_markers = "".join(
        f'<marker id="arrow-{i}" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">'
        f'<path d="M0,0 L7,3.5 L0,7 Z" fill="{palette[i % len(palette)]}"/></marker>'
        for i in range(len(themes))
    )

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="100%" style="font-family:'Microsoft YaHei','Segoe UI',sans-serif;">
  <defs>{defs_markers}</defs>
  <rect x="0" y="0" width="{w}" height="{h}" rx="10" fill="{WHITE}" stroke="{BORDER}" stroke-width="1.2"/>
  <rect x="0" y="0" width="{w}" height="40" rx="10" fill="{NAVY}"/>
  <rect x="0" y="28" width="{w}" height="12" fill="{NAVY}"/>
  <text x="20" y="25" font-size="13.5" font-weight="700" fill="{WHITE}">图 3 · 阶段主线相对强弱与资金轮动象限图（RRG 模型）</text>
  <text x="{w - 20}" y="25" font-size="11" text-anchor="end" fill="#D4C29A">虚线箭头表示阶段动量迁移方向（空心起点 → 实心当前）</text>

  <rect x="{px}" y="{py}" width="{pw/2}" height="{ph/2}" fill="#ECF3FA"/>
  <rect x="{mid_x}" y="{py}" width="{pw/2}" height="{ph/2}" fill="#EAF6F1"/>
  <rect x="{px}" y="{mid_y}" width="{pw/2}" height="{ph/2}" fill="#FDEEEE"/>
  <rect x="{mid_x}" y="{mid_y}" width="{pw/2}" height="{ph/2}" fill="#FEF6E6"/>
  <rect x="{px}" y="{py}" width="{pw}" height="{ph}" fill="none" stroke="{BORDER}" stroke-width="1.2"/>

  <line x1="{mid_x}" y1="{py}" x2="{mid_x}" y2="{py + ph}" stroke="{NAVY}" stroke-width="1.2" stroke-dasharray="4,3" opacity="0.5"/>
  <line x1="{px}" y1="{mid_y}" x2="{px + pw}" y2="{mid_y}" stroke="{NAVY}" stroke-width="1.2" stroke-dasharray="4,3" opacity="0.5"/>

  <text x="{px + 10}" y="{py + 18}" font-size="10.5" font-weight="700" fill="{BLUE}">↖ 超跌修复区 (Improving)</text>
  <text x="{px + pw - 10}" y="{py + 18}" font-size="10.5" font-weight="700" text-anchor="end" fill="{GREEN}">领涨主升区 (Leading) ↗</text>
  <text x="{px + 10}" y="{py + ph - 8}" font-size="10.5" font-weight="700" fill="{RED}">↙ 弱势承压区 (Lagging)</text>
  <text x="{px + pw - 10}" y="{py + ph - 8}" font-size="10.5" font-weight="700" text-anchor="end" fill="{AMBER}">高位分歧区 (Weakening) ↘</text>

  <text x="{mid_x}" y="{py + ph + 24}" font-size="11" font-weight="700" text-anchor="middle" fill="{MUTED}">相对强弱（RS-Ratio：跑输基准 ◀ 100 ▶ 跑赢基准）</text>
  <text x="24" y="{mid_y}" font-size="11" font-weight="700" text-anchor="middle" fill="{MUTED}" transform="rotate(-90 24 {mid_y})">动量加速度（RS-Momentum）</text>

  {"".join(nodes_svg)}
  {"".join(legend_svg)}
</svg>'''


def build_chart4_concept(data: dict) -> str:
    c4 = data.get("chart4_concept", {})
    title = c4.get("title", "图 4 · 每日投研机制图解")
    subtitle = c4.get("subtitle", "")
    left_box = c4.get("left_panel", {})
    right_box = c4.get("right_panel", {})
    bottom_rule = c4.get("takeaway", "")

    w, h = 920, 310

    def render_signal_panel(box, x0, accent, bg_soft):
        bars = box.get("bars", [])
        b_svg = []
        for idx, b in enumerate(bars[:4]):
            by = 112 + idx * 34
            pct_w = max(18, min(176, int(abs(float(b.get("score", 50))) * 1.76)))
            col = GREEN if b.get("tone") == "up" else (RED if b.get("tone") == "down" else (AMBER if b.get("tone") == "warn" else BLUE))
            b_svg.append(
                f'<text x="{x0 + 16}" y="{by + 14}" font-size="11" font-weight="700" fill="{INK}">{esc(b.get("label"))}</text>'
                f'<rect x="{x0 + 128}" y="{by + 3}" width="178" height="16" rx="4" fill="#EFECE6"/>'
                f'<rect x="{x0 + 128}" y="{by + 3}" width="{pct_w}" height="16" rx="4" fill="{col}" opacity="0.88"/>'
                f'<text x="{x0 + 314}" y="{by + 15}" font-size="10.5" font-weight="700" fill="{col}">{esc(b.get("value"))}</text>'
            )
        return (
            f'<rect x="{x0}" y="54" width="424" height="196" rx="8" fill="{bg_soft}" stroke="{BORDER}" stroke-width="1"/>'
            f'<rect x="{x0}" y="54" width="424" height="36" rx="8" fill="{accent}" opacity="0.12"/>'
            f'<text x="{x0 + 16}" y="77" font-size="12.5" font-weight="700" fill="{accent}">{esc(box.get("heading", ""))}</text>'
            f'<text x="{x0 + 16}" y="101" font-size="10.5" fill="{MUTED}">{esc(box.get("caption", ""))}</text>'
            + "".join(b_svg)
        )

    left_svg = render_signal_panel(left_box, 20, BLUE, "#F8FAFC")
    right_svg = render_signal_panel(right_box, 476, RED, "#FDF9F8")

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="100%" style="font-family:'Microsoft YaHei','Segoe UI',sans-serif;">
  <rect x="0" y="0" width="{w}" height="{h}" rx="10" fill="{WHITE}" stroke="{BORDER}" stroke-width="1.2"/>
  <rect x="0" y="0" width="{w}" height="40" rx="10" fill="{NAVY}"/>
  <rect x="0" y="28" width="{w}" height="12" fill="{NAVY}"/>
  <text x="20" y="25" font-size="13.5" font-weight="700" fill="{WHITE}">{esc(title)}</text>
  <text x="{w - 20}" y="25" font-size="11" text-anchor="end" fill="#D4C29A">{esc(subtitle)}</text>

  {left_svg}
  <text x="460" y="158" font-size="18" font-weight="700" text-anchor="middle" fill="{GOLD}">VS</text>
  {right_svg}

  <rect x="20" y="262" width="{w - 40}" height="34" rx="6" fill="{GOLD_SOFT}" stroke="#E3D2AA" stroke-width="1"/>
  <text x="34" y="283" font-size="11.5" font-weight="700" fill="{NAVY}">巨鳄实战准则：</text>
  <text x="126" y="283" font-size="11.2" fill="{INK}">{esc(bottom_rule)}</text>
</svg>'''


def render_html(data: dict, charts: dict) -> str:
    meta = data.get("meta", {})
    verdicts = data.get("executive_verdict", [])
    table_rows = data.get("cross_asset_table", [])
    events = data.get("major_events", [])
    leaders = data.get("stage_leaders", [])
    sector_tracks = data.get("key_tracks", [])
    ws = data.get("wall_street", {})
    catalysts = data.get("catalysts", [])
    lesson = data.get("daily_lesson", {})
    forecast = data.get("open_forecast")

    forecast_html = ""
    if isinstance(forecast, dict) and forecast:
        f_futures = "".join(
            f'<div style="background:{IVORY};border:1px solid {BORDER};border-radius:6px;padding:6px 8px;">'
            f'<div style="font-size:7.6pt;color:{MUTED};">{esc(x.get("name"))}</div>'
            f'<div style="font-weight:700;font-size:9.2pt;color:{NAVY};">{esc(x.get("value"))}</div>'
            f'<div class="{esc(x.get("cls", ""))}" style="font-size:8pt;font-weight:700;">{esc(x.get("change"))}</div>'
            f'</div>'
            for x in forecast.get("futures_snapshot", [])
        )
        f_drivers = "".join(
            f'<li style="margin-bottom:3px;"><strong>[{esc("利多" if d.get("impact") == "bull" else ("利空" if d.get("impact") == "bear" else "中性"))}] {esc(d.get("title"))}</strong>：{esc(d.get("detail"))}</li>'
            for d in forecast.get("news_drivers", [])
        )
        f_scenarios = "".join(
            f'<div style="background:{IVORY};border:1px solid {BORDER};border-radius:6px;padding:7px 9px;font-size:8.2pt;">'
            f'<div style="font-weight:700;color:{NAVY};margin-bottom:3px;">{esc(s.get("label"))}（{esc(s.get("probability"))}）</div>'
            f'<div style="margin-bottom:3px;">{esc(s.get("path"))}</div>'
            f'<div style="color:{MUTED};font-size:7.8pt;"><strong>触发/证伪：</strong>{esc(s.get("watch_trigger"))}</div>'
            f'</div>'
            for s in forecast.get("scenarios", [])
        )
        f_watch = "".join(
            f'<tr><td><strong>{esc(w.get("ticker"))}</strong></td>'
            f'<td style="font-weight:700;">{esc("偏强" if w.get("bias") == "bull" else ("承压" if w.get("bias") == "bear" else "分歧"))}</td>'
            f'<td>{esc(w.get("catalyst"))}</td>'
            f'<td class="num">{esc(w.get("key_level"))}</td></tr>'
            for w in forecast.get("open_watchlist", [])
        )
        forecast_html = f'''
  <div class="avoid-break" style="margin-top:8px;margin-bottom:10px;">
    <div class="sec-title">
      <span class="sec-num" style="background:{GOLD};color:{NAVY};">OPEN</span>
      <h2>今夜美股开盘走势推演（{esc(forecast.get("session_label", "盘前前瞻"))}）</h2>
      <span class="sec-en">{esc(forecast.get("headline_bias", ""))} · 置信度 {esc(forecast.get("confidence", ""))}</span>
    </div>
    <div style="background:{GOLD_SOFT};border:1px solid #DFC996;border-radius:7px;padding:8px 11px;font-size:8.7pt;margin-bottom:7px;">
      {esc(forecast.get("summary", ""))}
    </div>
    {f'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:7px;">{f_futures}</div>' if f_futures else ''}
    {f'<div style="background:{WHITE};border:1px solid {BORDER};border-radius:7px;padding:7px 11px;font-size:8.4pt;margin-bottom:7px;"><strong>盘前新闻催化：</strong><ul style="margin:4px 0 0 0;padding-left:16px;">{f_drivers}</ul></div>' if f_drivers else ''}
    {f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:7px;">{f_scenarios}</div>' if f_scenarios else ''}
    {f'<table style="margin-bottom:6px;"><thead><tr><th style="width:15%;">观察标的</th><th style="width:10%;">倾向</th><th>盘前核心催化</th><th style="width:20%;">关键点位</th></tr></thead><tbody>{f_watch}</tbody></table>' if f_watch else ''}
    {f'<div style="font-size:8pt;color:{MUTED};"><strong>开盘风控提示：</strong>{esc(forecast.get("risk_note", ""))}</div>' if forecast.get("risk_note") else ''}
  </div>'''

    verdict_html = "".join(
        f'<div class="verdict-item"><span class="v-num">0{i+1}</span>'
        f'<div><strong>{esc(v.get("title"))}</strong>：{esc(v.get("body"))}</div></div>'
        for i, v in enumerate(verdicts)
    )

    table_html = "".join(
        f'<tr><td><strong>{esc(r.get("metric"))}</strong></td>'
        f'<td class="num">{esc(r.get("close"))}</td>'
        f'<td class="num {esc(r.get("cls", ""))}">{esc(r.get("change"))}</td>'
        f'<td>{esc(r.get("signal"))}</td></tr>'
        for r in table_rows
    )

    events_html = ""
    for i, ev in enumerate(events):
        events_html += f'''
        <div class="event-card avoid-break">
          <div class="event-head">
            <span class="event-tag">热点 {i+1} · {esc(ev.get("category", "核心催化"))}</span>
            <h3>{esc(ev.get("title"))}</h3>
          </div>
          <p class="event-fact"><strong>事件与预期差：</strong>{esc(ev.get("fact"))} {esc(ev.get("pricing"))}</p>
          <div class="ls-grid">
            <div class="ls-box bull">
              <div class="ls-title">▲ 多头逻辑（Bull Case）</div>
              <p>{esc(ev.get("bull_case"))}</p>
            </div>
            <div class="ls-box bear">
              <div class="ls-title">▼ 空头逻辑与证伪红线（Bear &amp; Invalidation）</div>
              <p>{esc(ev.get("bear_case"))}</p>
            </div>
          </div>
          <div class="inst-bar"><strong>机构多空工具映射：</strong>{esc(ev.get("instruments"))}</div>
        </div>'''

    leaders_rows = "".join(
        f'<tr><td><strong>{esc(l.get("ticker"))}</strong><br><span class="sub">{esc(l.get("theme"))}</span></td>'
        f'<td class="num">{esc(l.get("price"))}<br><span class="{esc(l.get("cls", "pos"))}">{esc(l.get("change"))}</span></td>'
        f'<td><span class="pill {esc(l.get("status_cls", "pill-green"))}">{esc(l.get("status"))}</span><br>'
        f'<span class="sub">入池：{esc(l.get("entry_date"))}</span></td>'
        f'<td>{esc(l.get("bull_trigger"))}</td>'
        f'<td class="neg-text">{esc(l.get("invalidation"))}</td></tr>'
        for l in leaders
    )

    tracks_html = "".join(
        f'<div class="track-item"><strong>{esc(t.get("name"))}</strong>：{esc(t.get("summary"))}</div>'
        for t in sector_tracks
    )

    ws_bull = "".join(f'<li><strong>{esc(x.get("house"))}</strong>：{esc(x.get("view"))}</li>' for x in ws.get("bulls", []))
    ws_bear = "".join(f'<li><strong>{esc(x.get("house"))}</strong>：{esc(x.get("view"))}</li>' for x in ws.get("bears", []))

    cat_html = "".join(
        f'<div class="cat-card"><div class="cat-time">{esc(c.get("when"))}</div>'
        f'<div class="cat-body"><strong>{esc(c.get("event"))}</strong> — {esc(c.get("impact"))}</div></div>'
        for c in catalysts
    )

    progress_pct = round((lesson.get("lesson_num", 1) / max(lesson.get("total_lessons", 30), 1)) * 100)

    return f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"/>
<title>{esc(meta.get("doc_title", "美股每日大事记早报"))}</title>
<style>
  @page {{
    size: A4;
    margin: 12mm 12mm 13mm 12mm;
  }}
  * {{ box-sizing: border-box; }}
  body {{
    margin: 0;
    padding: 0;
    background: {IVORY};
    color: {INK};
    font-family: 'Microsoft YaHei', 'PingFang SC', 'Segoe UI', sans-serif;
    font-size: 9.5pt;
    line-height: 1.54;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}
  .page-break {{ page-break-before: always; break-before: page; }}
  .avoid-break {{ break-inside: avoid; page-break-inside: avoid; }}

  .masthead {{
    background: {NAVY};
    color: {WHITE};
    border-radius: 10px;
    padding: 15px 18px 13px 18px;
    border-bottom: 4px solid {GOLD};
    margin-bottom: 10px;
  }}
  .mast-top {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 7.4pt;
    letter-spacing: 0.6px;
    color: #D8C496;
    text-transform: uppercase;
    white-space: nowrap;
    margin-bottom: 5px;
  }}
  .masthead h1 {{
    margin: 0 0 5px 0;
    font-size: 14.8pt;
    font-weight: 700;
    line-height: 1.28;
    color: {WHITE};
  }}
  .mast-index {{
    font-size: 8.5pt;
    color: #CFD8E3;
    border-top: 1px solid rgba(255,255,255,0.16);
    padding-top: 6px;
    margin-top: 5px;
  }}
  .regime-banner {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: {GOLD_SOFT};
    border: 1px solid #E3D2AA;
    border-left: 4px solid {GOLD};
    border-radius: 6px;
    padding: 6px 12px;
    margin-bottom: 10px;
    font-size: 8.9pt;
  }}

  .sec-title {{
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 10px 0 7px 0;
    padding-bottom: 4px;
    border-bottom: 2px solid {NAVY};
  }}
  .sec-num {{
    background: {NAVY};
    color: {WHITE};
    font-family: Georgia, serif;
    font-size: 8.8pt;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 4px;
  }}
  .sec-title h2 {{
    margin: 0;
    font-size: 11.8pt;
    color: {NAVY};
  }}
  .sec-en {{
    margin-left: auto;
    font-size: 7.8pt;
    color: {GOLD};
    font-weight: 700;
    letter-spacing: 0.7px;
    text-transform: uppercase;
  }}

  .verdict-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 9px;
  }}
  .verdict-item {{
    background: {WHITE};
    border: 1px solid {BORDER};
    border-radius: 7px;
    padding: 7px 10px;
    display: flex;
    gap: 8px;
    font-size: 8.8pt;
  }}
  .v-num {{
    font-family: Georgia, serif;
    font-size: 11.5pt;
    font-weight: 700;
    color: {GOLD};
    line-height: 1.2;
  }}

  .chart-wrap {{ margin: 7px 0 9px 0; }}

  table {{
    width: 100%;
    border-collapse: collapse;
    background: {WHITE};
    border: 1px solid {BORDER};
    border-radius: 7px;
    overflow: hidden;
    font-size: 8.5pt;
    margin-bottom: 9px;
  }}
  th {{
    background: {NAVY};
    color: {WHITE};
    text-align: left;
    padding: 5.5px 8px;
    font-weight: 700;
    font-size: 8.3pt;
  }}
  td {{
    padding: 5px 8px;
    border-bottom: 1px solid #EFEAE0;
    vertical-align: top;
  }}
  tr:nth-child(even) td {{ background: #FBF9F5; }}
  .num {{ font-family: Georgia, 'Microsoft YaHei', serif; white-space: nowrap; }}
  .pos {{ color: {GREEN}; font-weight: 700; }}
  .neg {{ color: {RED}; font-weight: 700; }}
  .warn {{ color: {AMBER}; font-weight: 700; }}
  .sub {{ font-size: 7.7pt; color: {MUTED}; }}
  .neg-text {{ color: #8F251C; font-size: 8.2pt; }}

  .event-card {{
    background: {WHITE};
    border: 1px solid {BORDER};
    border-radius: 8px;
    padding: 10px 12px;
    margin-bottom: 9px;
  }}
  .event-head {{
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 5px;
  }}
  .event-tag {{
    background: {NAVY};
    color: #E7D4A8;
    font-size: 7.8pt;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 4px;
    white-space: nowrap;
  }}
  .event-head h3 {{
    margin: 0;
    font-size: 10.4pt;
    color: {NAVY};
  }}
  .event-fact {{
    margin: 4px 0 7px 0;
    font-size: 8.8pt;
    color: {INK};
  }}
  .ls-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 7px;
  }}
  .ls-box {{
    border-radius: 6px;
    padding: 7px 9px;
    font-size: 8.5pt;
  }}
  .ls-box p {{ margin: 3px 0 0 0; }}
  .ls-box.bull {{
    background: {GREEN_SOFT};
    border-left: 3.5px solid {GREEN};
  }}
  .ls-box.bear {{
    background: {RED_SOFT};
    border-left: 3.5px solid {RED};
  }}
  .ls-title {{ font-weight: 700; font-size: 8.4pt; }}
  .ls-box.bull .ls-title {{ color: {GREEN}; }}
  .ls-box.bear .ls-title {{ color: {RED}; }}
  .inst-bar {{
    background: #F4F1EA;
    border-radius: 5px;
    padding: 5px 9px;
    font-size: 8.3pt;
    color: {NAVY_MID};
  }}

  .pill {{
    display: inline-block;
    padding: 1.5px 6px;
    border-radius: 10px;
    font-size: 7.5pt;
    font-weight: 700;
  }}
  .pill-green {{ background: {GREEN_SOFT}; color: {GREEN}; }}
  .pill-amber {{ background: {AMBER_SOFT}; color: {AMBER}; }}
  .pill-blue {{ background: {BLUE_SOFT}; color: {BLUE}; }}
  .pill-red {{ background: {RED_SOFT}; color: {RED}; }}

  .tracks-box {{
    background: {WHITE};
    border: 1px solid {BORDER};
    border-radius: 8px;
    padding: 8px 11px;
    margin-bottom: 9px;
  }}
  .track-item {{
    font-size: 8.6pt;
    padding: 3.5px 0;
    border-bottom: 1px dashed #EAE3D7;
  }}
  .track-item:last-child {{ border-bottom: none; }}

  .ws-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 9px;
  }}
  .ws-card {{
    background: {WHITE};
    border: 1px solid {BORDER};
    border-radius: 8px;
    padding: 9px 11px;
  }}
  .ws-card h3 {{
    margin: 0 0 6px 0;
    font-size: 9.8pt;
    padding-bottom: 4px;
    border-bottom: 1.5px solid {BORDER};
  }}
  .ws-card.bull h3 {{ color: {GREEN}; border-color: {GREEN}; }}
  .ws-card.bear h3 {{ color: {RED}; border-color: {RED}; }}
  .ws-card ul {{ margin: 0; padding-left: 16px; font-size: 8.6pt; }}
  .ws-card li {{ margin-bottom: 4px; }}
  .ws-synthesis {{
    background: {NAVY};
    color: {WHITE};
    border-radius: 7px;
    padding: 8px 12px;
    font-size: 8.7pt;
    margin-bottom: 9px;
  }}
  .cat-card {{
    display: flex;
    gap: 10px;
    background: {WHITE};
    border: 1px solid {BORDER};
    border-left: 3.5px solid {GOLD};
    border-radius: 6px;
    padding: 6px 10px;
    margin-bottom: 6px;
    font-size: 8.6pt;
  }}
  .cat-time {{
    font-weight: 700;
    color: {NAVY};
    min-width: 96px;
    white-space: nowrap;
  }}

  .lesson-banner {{
    background: linear-gradient(135deg, {NAVY} 0%, {NAVY_MID} 100%);
    color: {WHITE};
    border-radius: 8px;
    padding: 11px 14px;
    margin-bottom: 9px;
  }}
  .lesson-top {{
    display: flex;
    justify-content: space-between;
    font-size: 8.2pt;
    color: #E2CE9F;
    margin-bottom: 4px;
  }}
  .lesson-banner h3 {{
    margin: 0 0 6px 0;
    font-size: 12pt;
    color: {WHITE};
  }}
  .prog-track {{
    background: rgba(255,255,255,0.2);
    height: 6px;
    border-radius: 3px;
    overflow: hidden;
  }}
  .prog-fill {{ background: {GOLD}; height: 100%; width: {progress_pct}%; }}
  .lesson-steps {{ display: grid; grid-template-columns: 1fr; gap: 7px; margin-top: 7px; }}
  .step-box {{
    background: {WHITE};
    border: 1px solid {BORDER};
    border-radius: 7px;
    padding: 8px 11px;
    font-size: 8.8pt;
  }}
  .step-box h4 {{ margin: 0 0 3px 0; font-size: 9.5pt; color: {NAVY}; }}
  .quiz-box {{
    background: {GOLD_SOFT};
    border: 1px solid #DFC996;
    border-radius: 7px;
    padding: 8px 11px;
    font-size: 8.6pt;
    margin-top: 7px;
  }}
  .footer-note {{
    margin-top: 10px;
    padding-top: 6px;
    border-top: 1px solid {BORDER};
    font-size: 7.6pt;
    color: {MUTED};
    display: flex;
    justify-content: space-between;
  }}
</style>
</head>
<body>

  <div class="masthead">
    <div class="mast-top">
      <span>INSTITUTIONAL MACRO &amp; EQUITY BRIEFING · 投资巨鳄每日图文早报</span>
      <span>SYDNEY {esc(meta.get("local_date"))} · US SESSION {esc(meta.get("us_date"))}</span>
    </div>
    <h1>{esc(meta.get("headline"))}</h1>
    <div class="mast-index">{esc(meta.get("index_line"))}</div>
  </div>

  <div class="regime-banner">
    <div><strong>当前周期定位（Market Regime）：</strong>{esc(meta.get("regime_label"))}</div>
    <div style="color:{NAVY_MID};font-weight:700;">{esc(meta.get("risk_appetite"))}</div>
  </div>

  <div class="sec-title">
    <span class="sec-num">01</span>
    <h2>巨鳄核心研判（30 秒读懂今日定价逻辑）</h2>
    <span class="sec-en">Executive CIO Verdict</span>
  </div>
  <div class="verdict-grid">{verdict_html}</div>
  {forecast_html}
  <div class="chart-wrap avoid-break">{charts["chart1"]}</div>

  <div class="avoid-break">
    <table>
      <thead>
        <tr>
          <th style="width:22%;">核心指标</th>
          <th style="width:17%;">收盘 / 最新</th>
          <th style="width:18%;">涨跌幅 / 变动</th>
          <th>买方定价信号</th>
        </tr>
      </thead>
      <tbody>{table_html}</tbody>
    </table>
  </div>

  <div class="page-break"></div>
  <div class="sec-title">
    <span class="sec-num">02</span>
    <h2>当期核心热点与巨鳄多空深度博弈</h2>
    <span class="sec-en">Hedge Fund Long / Short Playbook</span>
  </div>
  {events_html}

  <div class="page-break"></div>
  <div class="sec-title">
    <span class="sec-num">03</span>
    <h2>阶段强势主线、板块轮动与核心赛道全景</h2>
    <span class="sec-en">Stage Regime &amp; Momentum Rotation</span>
  </div>
  <div class="chart-wrap avoid-break">{charts["chart2"]}</div>
  <div class="chart-wrap avoid-break">{charts["chart3"]}</div>
  <div class="tracks-box avoid-break">{tracks_html}</div>

  <div class="page-break"></div>
  <div class="sec-title">
    <span class="sec-num">04</span>
    <h2>阶段强势股追踪池（动态延续与证伪红线）</h2>
    <span class="sec-en">Stage Leaders Watchlist</span>
  </div>
  <div class="avoid-break">
    <table>
      <thead>
        <tr>
          <th style="width:15%;">标的 / 赛道</th>
          <th style="width:14%;">最新价 / 涨跌</th>
          <th style="width:17%;">阶段状态</th>
          <th style="width:27%;">多头强化催化</th>
          <th style="width:27%;">空头预警 / 证伪红线</th>
        </tr>
      </thead>
      <tbody>{leaders_rows}</tbody>
    </table>
  </div>

  <div class="avoid-break">
    <div class="sec-title">
      <span class="sec-num">05</span>
      <h2>华尔街顶级机构多空分歧（共识 vs 预期差）</h2>
      <span class="sec-en">Wall Street Bull vs Bear</span>
    </div>
    <div class="ws-grid">
      <div class="ws-card bull">
        <h3>▲ 多头阵营核心逻辑</h3>
        <ul>{ws_bull}</ul>
      </div>
      <div class="ws-card bear">
        <h3>▼ 谨慎 / 空头阵营核心警示</h3>
        <ul>{ws_bear}</ul>
      </div>
    </div>
    <div class="ws-synthesis"><strong>巨鳄综合研判：</strong>{esc(ws.get("synthesis", ""))}</div>
  </div>

  <div class="avoid-break">
    <div class="sec-title">
      <span class="sec-num">06</span>
      <h2>盘后 / 周末与下一阶段关键催化雷达</h2>
      <span class="sec-en">Upcoming Catalysts &amp; Risk Radar</span>
    </div>
    {cat_html}
  </div>

  <div class="page-break"></div>
  <div class="sec-title">
    <span class="sec-num">07</span>
    <h2>每日系统化投研学院（持续进阶 · 永不重复）</h2>
    <span class="sec-en">Institutional Investor Academy</span>
  </div>
  <div class="lesson-banner avoid-break">
    <div class="lesson-top">
      <span>{esc(lesson.get("module_name"))} · {esc(lesson.get("lesson_id"))}</span>
      <span>课程进度：{esc(lesson.get("lesson_num"))} / {esc(lesson.get("total_lessons", 30))}（{progress_pct}%）</span>
    </div>
    <h3>{esc(lesson.get("title"))}</h3>
    <div class="prog-track"><div class="prog-fill"></div></div>
  </div>

  <div class="chart-wrap avoid-break">{charts["chart4"]}</div>

  <div class="lesson-steps">
    <div class="step-box avoid-break">
      <h4>① 底层机制与巨鳄视角拆解</h4>
      <div>{esc(lesson.get("concept"))}</div>
    </div>
    <div class="step-box avoid-break">
      <h4>② 结合今日真实行情的实战映射</h4>
      <div>{esc(lesson.get("live_mapping"))}</div>
    </div>
    <div class="step-box avoid-break">
      <h4>③ 实操纪律与 moomoo 看盘路径</h4>
      <div>{esc(lesson.get("moomoo_guide"))}</div>
    </div>
  </div>

  <div class="quiz-box avoid-break">
    <strong>💡 10 秒买方自测思考题：</strong>{esc(lesson.get("quiz"))}<br/>
    <span style="color:{MUTED};font-size:8.2pt;"><strong>参考思路：</strong>{esc(lesson.get("quiz_hint"))}</span>
  </div>

  <div class="footer-note">
    <span>数据来源交叉核对：Reuters / Bloomberg / WSJ / CNBC / Yahoo Finance / moomoo 公开数据（缺失项标明“暂缺”，绝不编造）</span>
    <span>客观买方投研分析 · 非具体买卖投资指令</span>
  </div>

</body>
</html>'''


def find_browser() -> str:
    for p in EDGE_PATHS:
        if os.path.exists(p):
            return p
    raise FileNotFoundError("Neither Microsoft Edge nor Google Chrome found.")


def main():
    if len(sys.argv) < 2:
        print("Usage: python render_brief.py <brief_json_path>", file=sys.stderr)
        sys.exit(1)

    json_path = Path(sys.argv[1]).resolve()
    data = json.loads(json_path.read_text(encoding="utf-8"))
    local_date = data.get("meta", {}).get("local_date", "unknown-date")

    base_dir = Path(__file__).resolve().parent.parent
    assets_dir = base_dir / "assets" / local_date
    html_dir = base_dir / "html"
    pdf_dir = base_dir / "pdf"
    profile_dir = base_dir / ".edge-profile"
    for d in (assets_dir, html_dir, pdf_dir, profile_dir):
        d.mkdir(parents=True, exist_ok=True)

    charts = {
        "chart1": build_chart1_cross_asset(data),
        "chart2": build_chart2_sectors_stocks(data),
        "chart3": build_chart3_rrg_rotation(data),
        "chart4": build_chart4_concept(data),
    }

    chart_files = {}
    for key, svg in charts.items():
        p = assets_dir / f"{key}.svg"
        p.write_text(svg, encoding="utf-8")
        chart_files[key] = str(p)

    html_content = render_html(data, charts)
    html_path = html_dir / f"{local_date}-美股早报.html"
    html_path.write_text(html_content, encoding="utf-8")

    pdf_path = pdf_dir / f"{local_date}-美股早报.pdf"
    browser = find_browser()
    cmd = [
        browser,
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--no-pdf-header-footer",
        f"--user-data-dir={profile_dir}",
        f"--print-to-pdf={pdf_path}",
        html_path.as_uri(),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
    if res.returncode != 0 or not pdf_path.exists() or pdf_path.stat().st_size < 1000:
        print(f"PDF render failed (code={res.returncode}): {res.stderr}", file=sys.stderr)
        sys.exit(2)

    print(json.dumps({
        "status": "ok",
        "pdf": str(pdf_path),
        "pdf_bytes": pdf_path.stat().st_size,
        "html": str(html_path),
        "charts": chart_files,
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
