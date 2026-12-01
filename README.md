# 股神成长日记（CIO Macro & Alpha Journal）

融合「桥水/橡树宏观周期预期差洞察」与「顶级对冲基金全能多空实战框架」的个人买方投研与动画进阶 PWA 终端。

## 每日进化流水线（自演进规范）

以后每日早报均以本 React PWA 为核心载体，并遵循「**每日复盘 + 持续进化**」双轨原则：

1. **读取持久化状态与课表**：
   - `engine/curriculum.json`（按 `current_lesson_index` 推进永不重复的 30 课）
   - `engine/market_regime_tracker.json`（继承前日周期、RRG 起点与强势股追踪池）
2. **实时联网交叉核对数据**：
   - 确认悉尼日期与美东最新交易日，严禁编造，缺失标明“暂缺”。
3. **撰写当日结构化 JSON**：
   - 写入 `data/YYYY-MM-DD-brief.json`。
4. **每日“加新东西”自我进化（至少 1 项增量升级）**：
   - 为当日新课 `L04–L30` 逐步扩充专属可拖动动画沙盘（`web/src/components/InteractiveLabs.tsx`）；
   - 将当日出现的新高频金融黑话加入行内解释词典（`web/src/data/glossary.ts`）；
   - 持续打磨视觉微交互、图表体验或手机端阅读细节。
5. **一键同步、构建并推送 GitHub Pages（手机 PWA 自动更新）**：
   ```bash
   python engine/publish_daily.py --push
   # 如需同时静默归档 PDF：
   python engine/publish_daily.py --with-pdf data/YYYY-MM-DD-brief.json --push
   ```
6. **滚动更新档案**：
   - 更新 `engine/market_regime_tracker.json` 与 `engine/curriculum.json`。

## 本地预览命令

```bash
cd web
npm run dev       # 开发热更新（电脑 + 同 Wi-Fi 手机）
npm run preview   # 生产构建预览
```
