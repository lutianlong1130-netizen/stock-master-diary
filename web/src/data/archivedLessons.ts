import { Chart4Concept, DailyLesson } from '../types'

export interface ArchivedLessonEntry {
  badge: string
  dateLabel: string
  lesson: DailyLesson
  conceptCompare: Chart4Concept
}

/**
 * Preserves unlocked lessons whose date brief was subsequently superseded
 * (e.g. 2026-12-03 morning L05 upgraded to 21:00 evening forecast edition L06).
 */
export const ARCHIVED_LESSONS: Record<string, ArchivedLessonEntry> = {
  L05: {
    badge: 'L05 · 12-03早',
    dateLabel: '2026-12-02',
    lesson: {
      module_name: '模块一：宏观周期与利率流动性定价',
      lesson_id: 'L05',
      lesson_num: 5,
      total_lessons: 35,
      title: '升级版美林时钟：再通胀、滞胀与软着陆下的股债金油大类配比',
      concept:
        '经典美林时钟用「经济增长方向 × 通胀方向」把宏观周期切成四个象限：①「复苏/软着陆（增长↑ 通胀↓）」：股债双牛、科技成长最强；②「过热/再通胀（增长↑ 通胀↑）」：大宗商品与顺周期工业能源（XLI/XLE）称王，长债受压；③「滞胀（增长↓ 通胀↑）」：华尔街最恐怖的象限——央行不敢降息甚至继续紧缩，导致股债双杀，唯独抗通胀的黄金、上游能源与刚需医疗/必选消费最抗跌；④「衰退（增长↓ 通胀↓）」：避险资金涌入长债（TLT）与黄金，股票全面杀盈利。但在当下“高利率+供应链/地缘扰动”时代，必须注意「相关性突变预警」：当通胀由地缘或关税推动时，黄金会打破与美元/美债利率的常规负相关，率先发飙。',
      live_mapping:
        '2026-12-02 美股收盘简直是 L05 的教科书现场演示！当天 ADP 就业仅增 7.6 万人显示劳动力边际微凉，但霍尔木兹海峡油轮触雷把 WTI 原油拉上 $87.46，10Y 美债死守 5.08%、DXY 站上 104.85。结果大类资产相关性瞬间突变：按常规逻辑，强美元 + 5.08% 美债应该砸盘黄金，但 COMEX 黄金却反常大涨 +1.61% 站上 $3,686；同时美股内部资金剧烈从高估值科技软件（NVDA -3.16%、MDB -19.38%）撤离，疯狂涌入医疗（XLV +1.69%）、公用（XLU +1.39%）、必选消费（XLP +1.27%）与能源（XLE +0.87%）。这正是市场提前给「再通胀滑向准滞胀」买保险的真实资金脚印！',
      moomoo_guide:
        '① 在 moomoo 建立一个名为「宏观罗盘」的 6 标的专属自选分组：SPY（大盘）、QQQ（长久期成长）、TLT（20年+长债）、GLD（黄金）、USO/XLE（原油能源）、UUP（美元指数）；② 每天开盘先看这 6 个标的近 5 日相对强弱：如果发现「TLT 和 QQQ 一起跌，而 GLD 和 XLE 一起涨」，立刻警觉宏观正从再通胀向滞胀象限滑动；③ 打开本页上方「L05 升级版美林时钟互动罗盘」，亲自拖动经济增长与通胀滑块，观察四象限下的股债金油最优权重配比如何自动切换。',
      quiz: '如果在接下来的周五非农（12/4）中出现“新增就业远低于预期（经济走弱）”，但同时中东油价冲破 $95 导致通胀黏性极强，美林时钟会落入哪个象限？此时为什么不要重仓抄底长久期美债（TLT）？',
      quiz_hint:
        '这会落入最棘手的「滞胀象限（增长↓ × 通胀↑）」！由于高油价会继续推升二次通胀预期、锁死美联储降息空间，长久期美债（TLT）不仅不能起到避险保护作用，反而可能遭遇“股债双杀”；此时更稳健的抗滞胀盾牌是黄金（GLD）、上游能源现金牛（XLE）、医疗必选防御（XLV/XLP）以及几乎无久期风险的短债现金（SHY）。',
    },
    conceptCompare: {
      title: '图 4 · 模块一第 5 课机制图解：升级版美林时钟——为何「油金齐涨 + 道指跑赢纳指」？',
      subtitle: 'L05 专题实战可视化 · 增长 × 通胀四象限大类资产罗盘',
      left_panel: {
        heading: '软着陆 / 再通胀扩张（强增长 × 温和通胀）',
        caption: '代表剧本：12/01 行情（ISM 55.4 · VIX暴跌 · 硬件与工业齐飞）',
        bars: [
          { label: '股票进攻资产 (XLK/XLI)', score: 92, value: '盈利上修盖过利率 ↑', tone: 'up' },
          { label: '顺周期大宗 (原油/工业)', score: 82, value: '需求驱动温和走强 ↑', tone: 'up' },
          { label: '长久期美债 (TLT)', score: 32, value: '收益率飙升遭抛售 ↓', tone: 'down' },
          { label: '防御与黄金 (GLD/XLV)', score: 38, value: '避险退潮相对跑输', tone: 'warn' },
        ],
      },
      right_panel: {
        heading: '准滞胀警报切入（12/02 盘面信号：原油$87.46 × 美债5.08%）',
        caption: '供给推升油价 + 高利率遏制高估值，防御价值与黄金同时苏醒',
        bars: [
          { label: '黄金 / 能源盾 (GLD/XLE)', score: 94, value: '黄金+1.61% / 油+1.22% ↑', tone: 'up' },
          { label: '医疗/公用防御 (XLV/XLU)', score: 88, value: 'XLV+1.69% / XLU+1.39% ↑', tone: 'up' },
          { label: '美债与高估值软件', score: 22, value: '10Y 5.08% / MDB -19% ↓', tone: 'down' },
          { label: '高Beta芯片/加密', score: 34, value: 'NVDA -3.16% / BTC -0.87%', tone: 'down' },
        ],
      },
      takeaway:
        '在“经济强+高利率”转向“供给胀+高利率（准滞胀）”的临界点，长债（TLT）已无法替股票兜底（股债双杀风险）；唯有大宗能源（XLE）、黄金（GLD）与刚需防御（XLV/XLP）能同时对抗通胀黏性与增长减速。',
    },
  },
}
