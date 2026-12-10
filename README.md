# 福建数据上机探查 · SQL 闯关道场（GitHub Pages 静态网站）

专门为 **COPD / 哮喘课题上机数据探查（Databend 平台）** 设计的零压力互动学习与闯关网站。纯静态 HTML + CSS + JS，**零外部依赖、国内秒开、支持手机和电脑、离线双击也能玩**。

## 包含内容
- **8 大闯关关卡（每关 3–5 分钟，自动保存进度）**：
  - 第 0 关：1-229 机房生存红线 & 入口分工（情景选择题）
  - 第 1 关：脏日期清洗与防转型报错（`NULLIF(TRIM())` + `TRY_CAST` + `COUNT_IF`）
  - 第 2 关：基线覆盖率 $w_0$ 与防除零（`100.0 * SUM(CASE WHEN) / NULLIF(COUNT(*), 0)`）
  - 第 3 关：★救命大招★ 未锁库新旧数据去重（`ROW_NUMBER() OVER (PARTITION BY ... ORDER BY updt_time DESC NULLS LAST)` + `WHERE rn = 1`）
  - 第 4 关：COPD / 哮喘精准正则筛选（`REGEXP '^J4[1-4]'` 与竖线防空格坑）
  - 第 5 关：医保官方字典（`11/13/21/41`）与 `COALESCE(dscg_way, '') <> '5'` 防 NULL 误删
  - 第 6 关：★防膨胀神技★ 明细先 `GROUP BY` 压成一行再 `LEFT JOIN`
  - 第 7 关（Boss 战）：机房 4 大经典报错急救室
- **1-228 随身工具箱**：
  - 报错 4 步自救流程图 & **4 行求助卡一键生成器**
  - 高频表 & 医保官方字典秒搜速查表
  - **单次探查日志 Markdown 一键生成器**

---

## 方式一：现在立刻本地开玩（最省事）
直接双击本文件夹里的 `index.html`，浏览器打开就能开始闯关！

## 方式二：3 步免费发布到 GitHub Pages（手机/任何电脑都能刷）
1. 打开 [GitHub](https://github.com/new) 新建一个公开仓库（例如命名为 `fj-sql-dojo`）。
2. 在新仓库页面点击 **uploading an existing file**，把本文件夹里的 4 个文件（`index.html`、`styles.css`、`levels.js`、`app.js`）直接拖进去并点 **Commit changes**。
3. 进入仓库的 **Settings → Pages**：
   - **Source** 选 `Deploy from a branch`
   - **Branch** 选 `main` / `/ (root)` → 点击 **Save**
4. 等约 1 分钟刷新页面，顶部就会出现你的专属网址：`https://<你的GitHub用户名>.github.io/fj-sql-dojo/`，手机随时刷关！
