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
   python engine/publish_daily.py --push          # 自动拉取最新 ETF 行情重算量化信号 + 同步早报并发布
   python engine/quant_engine.py                  # 单独运行双动量+反波动率+熔断量化引擎并打印体检表
   # 如需同时静默归档 PDF：
   python engine/publish_daily.py --with-pdf data/YYYY-MM-DD-brief.json --push
   ```
6. **「量化」个人终端（`量化` Tab + `学院 M7: L31–L35`）**：
   - 将 `US_Quant_Backtest_V1.ipynb` 升级为零依赖 Python + 浏览器原生实时回测引擎，包含「今日信号 × 早报联动」「实时调参沙盘（含未来函数作弊对比）」「样本外盲测与 5×5 参数高原热力图」「单日解剖显微镜（Step A→D）」与「个人模拟盘调仓日记」。
   - **云端全自动定时刷新**：GitHub Actions（`.github/workflows/deploy-pages.yml`）已配置每个美股交易日收盘后（周一至周五 `21:45 UTC`）自动抓取最新 ETF 行情、重算量化信号、提交快照并触发 GitHub Pages 手机 PWA 自动更新，也支持在 GitHub Actions 页面随时手动点击 `Run workflow`。
6. **滚动更新档案**：
   - 更新 `engine/market_regime_tracker.json` 与 `engine/curriculum.json`。

## 本地预览命令

```bash
cd web
npm run dev       # 开发热更新（电脑 + 同 Wi-Fi 手机）
npm run preview   # 生产构建预览
```
