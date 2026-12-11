// 8 大闯关关卡 + 高频表/字典 + v3 代码块目录 & 报错速查库（全部紧扣福建三医平台 kfly_fjcdc.thu_ 实战）
window.DOJO_LEVELS = [
  {
    id: "L0",
    shortTitle: "第 0 关 · 机房红线与库前缀",
    title: "第 0 关：1-229 机房生存红线、kfly_fjcdc 共用库与入口分工",
    xp: 80,
    mustKnow: true,
    type: "quiz",
    desc: "进机房前 10 秒必背！分清红线、共用库 kfly_fjcdc 与个人建表前缀 thu_resp_、以及 4 个平台入口。",
    learn: {
      summary: "进 1-229 机房不需要死背长代码（代码发管理员经腾讯通 RTX 导入），但必须把 4 条红线、共用库名 kfly_fjcdc 与个人前缀 thu_resp_ 刻在脑子里，绝不报警、绝不跟同组同学撞表！",
      mantra: "红线口诀：不带纸笔手机、不查特定人/院；共用库叫 kfly_fjcdc，自己建表加 thu_resp_；看字段去【数据管理】、跑摸底去【SQL开发】、建表去【作业开发】+【增量抓取】！",
      plainSummary: "把 kfly_fjcdc 想象成项目组 5 个账号共用的一个大文件夹：原始大表大家只读，你用作业开发建的 COPD/哮喘小表都贴上 thu_resp_ 标签存进去，跑完点一下“增量抓取”挂出来，最后进机房 RStudio Server 读小表算 PIN 和覆盖率！",
      points: [
        "物品红线：手机、电脑、纸、笔全部留在 1-228（机房 2 个摄像头实时抓拍报警）。",
        "查询红线：绝不写任何查特定医院名、特定姓名、特定身份证号的 SQL（系统即时报警）。",
        "共用库与防撞表：真实库名为 kfly_fjcdc，源表写 kfly_fjcdc.table227333；新建表一律写 kfly_fjcdc.thu_resp_*。",
        "入口分工：SQL 开发不支持 DESCRIBE 输出，看列名去【数据管理】点开具体表；建表落盘去【作业开发 → 拖 databend 算子连线】→ 跑完必做【数据管理 → 增量抓取】。",
        "代码搬运：在 1-228 改好 .sql / .R，发管理员经【腾讯通 RTX】导入云桌面账号（fjcdc00x）。"
      ],
      badCode: "-- ❌ 危险或会撞表/无输出\nDESCRIBE table263682;\nCREATE TABLE tmp_seed AS SELECT * FROM table227333 WHERE psn_name = '张三';",
      goodCode: "-- ✅ 安全摸底 + 标准库名与个人前缀\nSELECT table_name AS \"真实表名\", COUNT(*) AS \"字段数\"\nFROM information_schema.columns\nWHERE table_schema = 'kfly_fjcdc'\nGROUP BY table_name;"
    },
    questions: [
      {
        q: "1. 在机房【SQL 开发】窗口里敲了 `DESCRIBE table263682;` 却看不到字段列表，你应该去哪里看表有哪些列？",
        options: [
          "多跑几次 DESCRIBE，等系统刷新",
          "去【数据管理 → 点击具体数据集/表】直接查看，或查 information_schema.columns",
          "用手机拍一张电脑上的 Excel 字段表带进机房",
          "直接 SELECT * FROM kfly_fjcdc.table263682 不加 LIMIT 全表拉出来看"
        ],
        answer: 1,
        explain: "福建平台的【SQL 开发】不支持 DESCRIBE 输出，看表结构最快的办法是去【数据管理】点开具体表，或者查 information_schema.columns。"
      },
      {
        q: "2. 为什么我们在【作业开发】建新表时，要把表名写成 `kfly_fjcdc.thu_resp_yb_seed` 而不是随便叫 `tmp_seed`？",
        options: [
          "为了代码显得更长更专业",
          "因为项目组 5 个账号共用 kfly_fjcdc 库，加库名和个人前缀 thu_ 既方便查找又能防止与同组同学重名覆盖",
          "不加 thu_ 平台会直接报警",
          "Databend 只允许建以 thu_ 开头的表"
        ],
        answer: 1,
        explain: "项目组 5 个账号共用同一个 kfly_fjcdc 工作空间，加个人缩写前缀（thu_resp_*）就像在共用文件夹里给自己的文件贴名字标签，绝不撞表！"
      },
      {
        q: "3. 你在【作业开发】里连线跑完了 `02_extract` 生成了 4 张 `thu_resp_yb_*` 表，接下来必须多做哪一步，RStudio 才能看到这些新表？",
        options: [
          "去【数据管理 → 增量抓取】把新生成的表勾选挂出来",
          "重启云桌面电脑",
          "把表名改成中文",
          "在 SQL 开发里重新跑一遍 CREATE TABLE"
        ],
        answer: 0,
        explain: "在【作业开发】用 databend 算子落盘建表后，必须去【数据管理 → 增量抓取】，新表才会登记显示出来供 RStudio 读取。"
      },
      {
        q: "4. 以下哪条 SQL 在 1-229 机房里属于【绝对红线】，一跑就可能触发大数据集团报警？",
        options: [
          "按 YEAR(TRY_CAST(diag_time AS DATE)) 统计 COPD 每年行数",
          "按 med_type 分组统计 2024 年急诊和住院人次",
          "WHERE certno = '35010219800101xxxx' 查某位患者的住院明细",
          "查 2024 年 1 月吸入药 hilist_name 的 Top 50 频次"
        ],
        answer: 2,
        explain: "严禁查询任何特定医院名、特定姓名、特定身份证号！所有探查都只做群体汇总或字典分布。"
      }
    ]
  },

  {
    id: "L1",
    shortTitle: "第 1 关 · 脏日期与 TRY_CAST",
    title: "第 1 关：清洗脏日期 + 防转型报错",
    xp: 100,
    mustKnow: false,
    type: "sql",
    desc: "医保诊断表 kfly_fjcdc.table263682 的 diag_time 常混有空格和乱码日期，学会安全转 DATE 并统计空白/坏日期数。",
    learn: {
      summary: "真实医保/医疗库里的日期常以文本形式存储，夹杂纯空格（'   '）或非法日期（'2024/99/99'）。如果直接用 CAST，只要 1000 万行里有 1 行脏数据，整条 SQL 就会瞬间报错中断！",
      mantra: "防炸口诀：文本转日期/数字永远写 TRY_CAST；去空格判空写 NULLIF(TRIM(x), '')；Databend 条件计数写 COUNT_IF（带下划线）！",
      plainSummary: "先把 demo 表的日期去掉首尾空格、空字符串变 NULL 存为 raw_val，再用 TRY_CAST 安全转成日期 dt（乱码温柔变 NULL 不报错），最后在草稿表 clean 里用 COUNT_IF 分别数出总行数、空白数、坏日期数和 2024 有效数。",
      points: [
        "括号写法别错：NULLIF(TRIM(diag_time), '') —— TRIM 先自己闭括号，后面是两个紧挨着的英文单引号 ''。",
        "FROM 前面绝不能多加逗号！且所有引号/括号必须用英文半角。",
        "Databend 专属拼写：必须写 COUNT_IF（中间有下划线 _），写 COUNTIF 会报错。",
        "外层 FROM clean 里已经造了新列名 raw_val 和 dt，直接用新列名即可，找不到原列名 diag_time。"
      ],
      badCode: "-- ❌ 常见手敲坑：裸 CAST、漏下划线 COUNTIF、中文引号、FROM前多逗号\nSELECT TRY_CAST(diag_time AS DATE) AS dt,\nFROM demo;",
      goodCode: "-- ✅ 先去空格转 NULL，再用 TRY_CAST 安全转型\nSELECT\n  NULLIF(TRIM(diag_time), '') AS raw_val,\n  TRY_CAST(NULLIF(TRIM(diag_time), '') AS DATE) AS dt\nFROM demo;"
    },
    cloze: {
      prompt: "点击下方词块（或直接输入），补全清洗脏日期与统计 2024 年有效行数的 Databend SQL：",
      template: `WITH demo AS (
    SELECT '2024-05-10' AS diag_time
    UNION ALL SELECT '   '
    UNION ALL SELECT '2024/99/99'
    UNION ALL SELECT '2023-11-01'
),
clean AS (
    SELECT
        {{0}}(TRIM(diag_time), '') AS raw_val,
        {{1}}(NULLIF(TRIM(diag_time), '') AS DATE) AS dt
    FROM demo
)
SELECT
    COUNT(*) AS "总行数",
    {{2}}(raw_val IS NULL) AS "空白数",
    COUNT_IF(raw_val IS NOT NULL AND dt IS NULL) AS "坏日期数",
    COUNT_IF(dt {{3}} '2024-01-01' AND '2024-12-31') AS "2024有效数"
FROM clean;`,
      answers: ["NULLIF", "TRY_CAST", "COUNT_IF", "BETWEEN"],
      wordBank: ["NULLIF", "TRY_CAST", "COUNT_IF", "BETWEEN", "CAST", "COUNTIF"]
    },
    freeCode: {
      prompt: "进阶实战：不看提示，补全下面这段 SQL（注意英文半角符号、COUNT_IF 下划线和 FROM 前不加逗号）。",
      starter: `WITH demo AS (
    SELECT '2024-05-10' AS diag_time
    UNION ALL SELECT '   '
    UNION ALL SELECT '2024/99/99'
    UNION ALL SELECT '2023-11-01'
),
clean AS (
    SELECT
        -- 在这里写 raw_val 和 dt（记得去空格 + 防转型报错）
        
    FROM demo
)
SELECT
    COUNT(*) AS "总行数",
    -- 在这里补充空白数、坏日期数、2024有效数
    
FROM clean;`,
      solution: `WITH demo AS (
    SELECT '2024-05-10' AS diag_time
    UNION ALL SELECT '   '
    UNION ALL SELECT '2024/99/99'
    UNION ALL SELECT '2023-11-01'
),
clean AS (
    SELECT
        NULLIF(TRIM(diag_time), '') AS raw_val,
        TRY_CAST(NULLIF(TRIM(diag_time), '') AS DATE) AS dt
    FROM demo
)
SELECT
    COUNT(*) AS "总行数",
    COUNT_IF(raw_val IS NULL) AS "空白数",
    COUNT_IF(raw_val IS NOT NULL AND dt IS NULL) AS "坏日期数",
    COUNT_IF(dt BETWEEN '2024-01-01' AND '2024-12-31') AS "2024有效数"
FROM clean;`,
      checks: [
        {
          test: (sql) => !/[“”（）]/.test(sql),
          err: "【标点预警】检测到中文全角引号或括号（“ ” （ ））！SQL 里必须全部用英文半角符号。"
        },
        {
          test: (sql) => !/(?<![A-Z_])CAST\s*\(/i.test(sql),
          err: "【机房报错预警】检测到裸 CAST(...)！遇到 '2024/99/99' 会直接抛出 Cast error，请改成 TRY_CAST(...)。"
        },
        {
          test: (sql) => /TRY_CAST\s*\([\s\S]*AS\s+DATE\s*\)/i.test(sql),
          err: "缺少 TRY_CAST(... AS DATE) 安全转日期写法。"
        },
        {
          test: (sql) => /TRIM\s*\(/i.test(sql) && /NULLIF\s*\(/i.test(sql),
          err: "记得用 NULLIF(TRIM(diag_time), '') 把纯空格字符串转为 NULL。"
        },
        {
          test: (sql) => !/COUNTIF\s*\(/i.test(sql) && /COUNT_IF\s*\(/i.test(sql),
          err: "Databend 条件计数必须写 COUNT_IF(...)（中间带下划线 _），不要写成 COUNTIF。"
        },
        {
          test: (sql) => /2024-01-01/.test(sql) && /2024-12-31/.test(sql),
          err: "请补上 2024 年有效区间（'2024-01-01' 到 '2024-12-31'）。"
        }
      ]
    },
    preview: {
      columns: ["总行数", "空白数", "坏日期数", "2024有效数"],
      rows: [["4", "1", "1", "1"]]
    }
  },

  {
    id: "L2",
    shortTitle: "第 2 关 · 覆盖率 w0 防除零",
    title: "第 2 关：按组算基线覆盖率 w0 + 防分母为 0",
    xp: 100,
    mustKnow: false,
    type: "sql",
    desc: "课题核心指标之一就是算基线覆盖率（w0），学会 COUNT(*) 数分母、SUM(CASE WHEN) 算分子与防除零。",
    learn: {
      summary: "直接写 `分子 / 分母` 有两大坑：① 整数相除可能截断成 0；② 某分组分母为 0 时直接报 Division by zero！同时分清 COUNT(*)（数人头/分母）和 SUM(CASE WHEN ...)（把达标的 1 加起来/分子）。",
      mantra: "比例口诀：永远写成 ROUND(100.0 * 分子 / NULLIF(分母, 0), 2) —— 100.0 保小数，NULLIF 防除零，ROUND 是四舍五入（不是相除）！",
      plainSummary: "按医疗类别 med_type 分组，用 COUNT(*) 数每组总人头当分母、用 SUM(CASE WHEN ...) 把达标的 1 加起来当分子，乘以 100.0 防丢小数、分母包 NULLIF(..., 0) 防除零，最后 ROUND(..., 2) 四舍五入保留两位小数。",
      points: [
        "WITH demo AS (SELECT ... UNION ALL ...) 是在草稿纸上竖着拼（加行数）造一张 4 行测试小表；真实机房里直接写 FROM kfly_fjcdc.表名 即可。",
        "COUNT(*) = 数有几行（分母）；SUM(CASE WHEN has_abx = 1 THEN 1 ELSE 0 END) = 达标记 1、不达标记 0 再加总（分子）。",
        "ROUND(x, 2) 的作用是四舍五入保留 2 位小数，真正的除法是中间的斜杠 /。"
      ],
      badCode: "-- ❌ 两个坑：整数相除可能变 0，且分母为 0 会直接报错\nSELECT SUM(has_abx) / COUNT(*) AS pct FROM demo;",
      goodCode: "-- ✅ 乘 100.0 + NULLIF(COUNT(*), 0) + ROUND 保留 2 位\nSELECT ROUND(100.0 * SUM(CASE WHEN has_abx = 1 THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0), 2) AS \"覆盖率_pct\"\nFROM demo GROUP BY med_type;"
    },
    cloze: {
      prompt: "补全按医疗类别（med_type）计算 COPD 住院抗生素覆盖率（保留 2 位小数）的 SQL：",
      template: `WITH demo AS (
    SELECT '21' AS med_type, 1 AS has_abx
    UNION ALL SELECT '21', 0
    UNION ALL SELECT '21', 1
    UNION ALL SELECT '26', 0
)
SELECT
    med_type AS "医疗类别",
    COUNT(*) AS "分母次数",
    SUM({{0}} WHEN has_abx = 1 THEN 1 ELSE 0 END) AS "分子次数",
    {{1}}({{2}} * SUM(CASE WHEN has_abx = 1 THEN 1 ELSE 0 END) / {{3}}(COUNT(*), 0), 2) AS "覆盖率_pct"
FROM demo
GROUP BY med_type
ORDER BY med_type;`,
      answers: ["CASE", "ROUND", "100.0", "NULLIF"],
      wordBank: ["CASE", "ROUND", "100.0", "NULLIF", "100", "COALESCE"]
    },
    freeCode: {
      prompt: "进阶实战：按 med_type 分组，算出分母次数、分子次数，并用防除零写法算出保留 2 位小数的覆盖率_pct。",
      starter: `WITH demo AS (
    SELECT '21' AS med_type, 1 AS has_abx
    UNION ALL SELECT '21', 0
    UNION ALL SELECT '21', 1
    UNION ALL SELECT '26', 0
)
SELECT
    med_type AS "医疗类别",
    COUNT(*) AS "分母次数",
    -- 写出分子次数和覆盖率_pct
    
FROM demo
GROUP BY med_type
ORDER BY med_type;`,
      solution: `WITH demo AS (
    SELECT '21' AS med_type, 1 AS has_abx
    UNION ALL SELECT '21', 0
    UNION ALL SELECT '21', 1
    UNION ALL SELECT '26', 0
)
SELECT
    med_type AS "医疗类别",
    COUNT(*) AS "分母次数",
    SUM(CASE WHEN has_abx = 1 THEN 1 ELSE 0 END) AS "分子次数",
    ROUND(100.0 * SUM(CASE WHEN has_abx = 1 THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0), 2) AS "覆盖率_pct"
FROM demo
GROUP BY med_type
ORDER BY med_type;`,
      checks: [
        {
          test: (sql) => !/[“”（）]/.test(sql),
          err: "【标点预警】检测到中文全角引号或括号，请改成英文半角！"
        },
        {
          test: (sql) => /100\.0/.test(sql),
          err: "记得乘以 100.0（带小数点），防止整数除法丢失小数！"
        },
        {
          test: (sql) => /NULLIF\s*\(\s*COUNT\s*\(\s*\*\s*\)\s*,\s*0\s*\)/i.test(sql),
          err: "分母请包上 NULLIF(COUNT(*), 0) 防止除零报错。"
        },
        {
          test: (sql) => /ROUND\s*\(/i.test(sql),
          err: "记得用 ROUND(..., 2) 保留 2 位小数。"
        },
        {
          test: (sql) => /GROUP\s+BY\s+med_type/i.test(sql),
          err: "缺少 GROUP BY med_type 分组。"
        }
      ]
    },
    preview: {
      columns: ["医疗类别", "分母次数", "分子次数", "覆盖率_pct"],
      rows: [
        ["21", "3", "2", "66.67"],
        ["26", "1", "0", "0.00"]
      ]
    }
  },

  {
    id: "L3",
    shortTitle: "第 3 关 · ★未锁库去重★",
    title: "第 3 关：★救命大招★ 未锁库新旧数据去重",
    xp: 130,
    mustKnow: true,
    type: "sql",
    desc: "福建平台未锁库，同一条就诊可能被医院修正后上传多次！必须用 ROW_NUMBER() 按更新时间降序只留最新 1 条。",
    learn: {
      summary: "平台数据是叠加更新的，同一笔就诊 mdtrt_id = 'M001' 可能同时存着旧版本（存活）和新修正版本（死亡）。不去重就会把一次就诊算两次，甚至读到旧的错误状态！",
      mantra: "去重口诀：PARTITION BY 业务主键，ORDER BY 更新时间 DESC NULLS LAST（带 S！），CTE 包一层，外层永远 WHERE rn = 1！",
      plainSummary: "从 demo 表里，按每次就诊（mdtrt_id，不是患者 ID certno）分组，把组内记录按更新时间（转 TIMESTAMP 带时分秒）从新到旧排、缺失/脏日期扔最后，给每条记录打上 1、2、3 的名次放到新列 rn 里存成草稿表 ranked，最后外层挑出 WHERE rn = 1 的最新一条。",
      points: [
        "分清主键：mdtrt_id = 每次就诊 ID（1 个人看 5 次病有 5 个 mdtrt_id）；certno 才是患者身份证号！病案首页就诊三键是 uscid, patient_no, mdtrt_sn。",
        "为什么用 TIMESTAMP 不用 DATE？同一天上午 10 点和下午 3 点改了两次，带时分秒的 TIMESTAMP 才能比出谁最新。",
        "拼写别漏 S：必须是 NULLS LAST（不是 NULL LAST），它会把缺失和脏日期转成的 NULL 全部扔到最后。",
        "为什么必须用 CTE（WITH ranked AS）外包一层？因为 WHERE 比 SELECT 先执行，必须先在里层算出名次列 rn，外层才能写 WHERE rn = 1！"
      ],
      badCode: "-- ❌ 错误1：直接在 WHERE 里写窗口函数\n-- ❌ 错误2：漏写 NULLS LAST 的 S\nSELECT * FROM demo WHERE ROW_NUMBER() OVER (...) = 1;",
      goodCode: "-- ✅ 标准模板：CTE 编号 + 外层 WHERE rn = 1\nWITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY mdtrt_id\n    ORDER BY TRY_CAST(updt_time AS TIMESTAMP) DESC NULLS LAST\n  ) AS rn\n  FROM demo\n)\nSELECT * FROM ranked WHERE rn = 1;"
    },
    cloze: {
      prompt: "补全未锁库去重 SQL，让 M001 只保留 2024-06-02 最新的那一条（dscg_way = '5'）：",
      template: `WITH demo AS (
    SELECT 'M001' AS mdtrt_id, '1' AS dscg_way, '2024-06-01 10:00:00' AS updt_time
    UNION ALL SELECT 'M001', '5', '2024-06-02 09:00:00'
    UNION ALL SELECT 'M002', '1', '2024-06-03 08:00:00'
),
ranked AS (
    SELECT
        mdtrt_id, dscg_way, updt_time,
        {{0}}() OVER (
            {{1}} mdtrt_id
            ORDER BY TRY_CAST(updt_time AS TIMESTAMP) {{2}} NULLS LAST
        ) AS rn
    FROM demo
)
SELECT mdtrt_id, dscg_way, updt_time
FROM ranked
WHERE {{3}};`,
      answers: ["ROW_NUMBER", "PARTITION BY", "DESC", "rn = 1"],
      wordBank: ["ROW_NUMBER", "PARTITION BY", "DESC", "rn = 1", "GROUP BY", "ASC"]
    },
    freeCode: {
      prompt: "进阶实战：手敲完整未锁库去重逻辑，对 mdtrt_id 按 updt_time 降序编号并只保留最新 1 条。",
      starter: `WITH demo AS (
    SELECT 'M001' AS mdtrt_id, '1' AS dscg_way, '2024-06-01 10:00:00' AS updt_time
    UNION ALL SELECT 'M001', '5', '2024-06-02 09:00:00'
    UNION ALL SELECT 'M002', '1', '2024-06-03 08:00:00'
),
ranked AS (
    SELECT
        mdtrt_id, dscg_way, updt_time,
        -- 在这里写 ROW_NUMBER() 窗口函数
        
    FROM demo
)
SELECT mdtrt_id, dscg_way, updt_time
FROM ranked
-- 外层过滤条件
;`,
      solution: `WITH demo AS (
    SELECT 'M001' AS mdtrt_id, '1' AS dscg_way, '2024-06-01 10:00:00' AS updt_time
    UNION ALL SELECT 'M001', '5', '2024-06-02 09:00:00'
    UNION ALL SELECT 'M002', '1', '2024-06-03 08:00:00'
),
ranked AS (
    SELECT
        mdtrt_id, dscg_way, updt_time,
        ROW_NUMBER() OVER (
            PARTITION BY mdtrt_id
            ORDER BY TRY_CAST(updt_time AS TIMESTAMP) DESC NULLS LAST
        ) AS rn
    FROM demo
)
SELECT mdtrt_id, dscg_way, updt_time
FROM ranked
WHERE rn = 1;`,
      checks: [
        {
          test: (sql) => !/[“”（）]/.test(sql),
          err: "【标点预警】检测到中文全角引号或括号，请改成英文半角！"
        },
        {
          test: (sql) => /ROW_NUMBER\s*\(\s*\)\s*OVER\s*\(/i.test(sql),
          err: "缺少 ROW_NUMBER() OVER (...) 窗口函数。"
        },
        {
          test: (sql) => /PARTITION\s+BY\s+mdtrt_id/i.test(sql),
          err: "PARTITION BY 后面要写业务主键 mdtrt_id。"
        },
        {
          test: (sql) => /ORDER\s+BY[\s\S]*updt_time[\s\S]*DESC/i.test(sql),
          err: "ORDER BY 要按 updt_time 降序（DESC）排列，才能让最新记录排第 1。"
        },
        {
          test: (sql) => /NULLS\s+LAST/i.test(sql),
          err: "请加上 NULLS LAST（注意 NULL 后面有个 S！），防止空时间戳抢占 rn = 1！"
        },
        {
          test: (sql) => /WHERE\s+rn\s*=\s*1/i.test(sql),
          err: "外层别忘了写 WHERE rn = 1，否则去重没生效！"
        }
      ]
    },
    preview: {
      columns: ["mdtrt_id", "dscg_way", "updt_time"],
      rows: [
        ["M001", "5", "2024-06-02 09:00:00"],
        ["M002", "1", "2024-06-03 08:00:00"]
      ]
    }
  },

  {
    id: "L4",
    shortTitle: "第 4 关 · COPD/哮喘正则",
    title: "第 4 关：正则筛选 COPD / 哮喘编码与中文病名",
    xp: 100,
    mustKnow: false,
    type: "sql",
    desc: "一行正则代替十几个 LIKE！精准圈出 COPD（J41–J44）与哮喘（J45–J46），掌握竖线与小数点转义。",
    learn: {
      summary: "查 ICD-10 编码或医保目录药品名时，写一堆 `LIKE '%...%' OR LIKE '%...%'` 又长又容易漏括号。Databend 里用 `REGEXP` 一行就能搞定！",
      mantra: "正则口诀：^ 表示开头，[1-4] 表示 1到4，| 表示“或者”——竖线两边绝不敲空格，匹配真实小数点写 \\\\.！",
      plainSummary: "先用 WHERE 只留下以 J41–J46 开头或中文含慢阻肺/哮喘的行，再用 CASE WHEN 给 J41–J44 贴 COPD 标签、给 J45–J46 贴 Asthma 标签。",
      points: [
        "diag_code REGEXP '^J4[1-4]'：匹配以 J41、J42、J43、J44 开头的 COPD 编码（如 J44.100）。",
        "中文多关键词用竖线 | 隔开：'慢阻肺|慢性阻塞性肺|COPD'，千万别在 | 两边多敲空格！",
        "手术表查机械通气编码时，小数点在正则里是万能通配符，所以必须双反斜杠转义：`^(93\\\\.90|93\\\\.91|96\\\\.04|96\\\\.7)`，表示以 93.90、93.91、96.04、96.7（含 96.70/71/72）开头。"
      ],
      badCode: "-- ❌ 坑：| 两边多敲了空格，导致中文匹配失败！\nWHERE diag_name REGEXP '慢阻肺 | 哮喘'",
      goodCode: "-- ✅ 干净利落，竖线紧贴关键词\nWHERE diag_code REGEXP '^J4[1-6]' OR diag_name REGEXP '慢阻肺|哮喘'"
    },
    cloze: {
      prompt: "补全诊断表筛 COPD / 哮喘并打病种标签的 SQL：",
      template: `WITH demo AS (
    SELECT 'J44.100' AS diag_code, '慢性阻塞性肺疾病伴急性加重' AS diag_name
    UNION ALL SELECT 'J45.900', '支气管哮喘'
    UNION ALL SELECT 'I10', '原发性高血压'
)
SELECT
    diag_code, diag_name,
    CASE
        WHEN diag_code {{0}} '{{1}}' OR diag_name REGEXP '慢阻肺|慢性阻塞性肺|COPD' THEN 'COPD'
        WHEN diag_code REGEXP '{{2}}' OR diag_name REGEXP '哮喘' THEN 'Asthma'
        ELSE 'Other'
    END AS "病种标签"
FROM demo
WHERE diag_code REGEXP '{{3}}' OR diag_name REGEXP '慢阻肺|哮喘';`,
      answers: ["REGEXP", "^J4[1-4]", "^J4[5-6]", "^J4[1-6]"],
      wordBank: ["REGEXP", "^J4[1-4]", "^J4[5-6]", "^J4[1-6]", "LIKE", "J4[1-4]$"]
    },
    freeCode: {
      prompt: "进阶实战：用 CASE WHEN + REGEXP 给 COPD 和哮喘贴上“病种标签”，并在 WHERE 里过滤掉高血压等无关记录。",
      starter: `WITH demo AS (
    SELECT 'J44.100' AS diag_code, '慢性阻塞性肺疾病伴急性加重' AS diag_name
    UNION ALL SELECT 'J45.900', '支气管哮喘'
    UNION ALL SELECT 'I10', '原发性高血压'
)
SELECT
    diag_code, diag_name,
    CASE
        -- 写出 COPD 和 Asthma 的判断分支
        
        ELSE 'Other'
    END AS "病种标签"
FROM demo
-- 写出 WHERE 过滤条件
;`,
      solution: `WITH demo AS (
    SELECT 'J44.100' AS diag_code, '慢性阻塞性肺疾病伴急性加重' AS diag_name
    UNION ALL SELECT 'J45.900', '支气管哮喘'
    UNION ALL SELECT 'I10', '原发性高血压'
)
SELECT
    diag_code, diag_name,
    CASE
        WHEN diag_code REGEXP '^J4[1-4]' OR diag_name REGEXP '慢阻肺|慢性阻塞性肺|COPD' THEN 'COPD'
        WHEN diag_code REGEXP '^J4[5-6]' OR diag_name REGEXP '哮喘' THEN 'Asthma'
        ELSE 'Other'
    END AS "病种标签"
FROM demo
WHERE diag_code REGEXP '^J4[1-6]' OR diag_name REGEXP '慢阻肺|哮喘';`,
      checks: [
        {
          test: (sql) => !/REGEXP\s+'[^']*\s\|\s[^']*'/i.test(sql),
          err: "【正则大坑】检测到你在 | 两边敲了空格！中文正则竖线两边千万不要留空格。"
        },
        {
          test: (sql) => /\^J4\[1-4\]/.test(sql),
          err: "COPD 编码正则应包含 '^J4[1-4]'。"
        },
        {
          test: (sql) => /\^J4\[5-6\]/.test(sql),
          err: "哮喘编码正则应包含 '^J4[5-6]'。"
        },
        {
          test: (sql) => /WHERE[\s\S]*REGEXP/i.test(sql),
          err: "别忘了在 WHERE 中用 REGEXP 过滤掉无关诊断（如高血压 I10）。"
        }
      ]
    },
    preview: {
      columns: ["diag_code", "diag_name", "病种标签"],
      rows: [
        ["J44.100", "慢性阻塞性肺疾病伴急性加重", "COPD"],
        ["J45.900", "支气管哮喘", "Asthma"]
      ]
    }
  },

  {
    id: "L5",
    shortTitle: "第 5 关 · 医保字典与 NULL 坑",
    title: "第 5 关：医保官方字典值转换 + NULL 避坑",
    xp: 110,
    mustKnow: false,
    type: "sql",
    desc: "熟悉 med_type 官方码值（11/13/21/41），并掌握 dscg_way = '5'（死亡）判断中致命的 NULL 陷阱！",
    learn: {
      summary: "门诊和定点药店记录的 `dscg_way`（离院方式）往往是 `NULL`！在 SQL 里，`NULL <> '5'` 会变成 UNKNOWN，直接写进 WHERE 会把所有门诊和药店记录全误删！",
      mantra: "NULL 口诀：COALESCE = “从左往右找备胎”；判断不等于某值，永远写 COALESCE(字段, '') <> '5'！",
      plainSummary: "把医保数字代码 med_type 翻译成住院/急诊/门诊/药店标签，并用 COALESCE(dscg_way, '') 给门诊/药店的 NULL 找空字符串当备胎，避免直接写 dscg_way <> '5' 误删门诊和药店记录。",
      points: [
        "med_type 官方核心码值：'21'/'26'/'52'/'9938'/'9939'/'9940' = 住院(INP)；'13' = 急诊(ER)；'11'/'12'/'14' = 门诊/门慢门特(OUTP)；'41' = 定点药店购药(PHARMACY)。",
        "dscg_way（discharge way 离院方式）官方码值：1 医嘱离院、2 转院、3 转社区、4 非医嘱离院、5 死亡。",
        "COALESCE 找备胎两大妙用：① COALESCE(dscg_way, '') 防 NULL 误杀；② COALESCE(sapl_time, rpt_time) 缺采样时间时自动拿报告时间顶上。"
      ],
      badCode: "-- ❌ 致命 Bug：门诊和药店的 dscg_way 是 NULL，会被 WHERE 全部误删！\nSELECT * FROM kfly_fjcdc.table227333 WHERE dscg_way <> '5';",
      goodCode: "-- ✅ 安全写法：用 COALESCE 兜底 NULL\nSELECT * FROM kfly_fjcdc.table227333 WHERE COALESCE(dscg_way, '') <> '5';"
    },
    cloze: {
      prompt: "补全医保字典映射（住院/急诊/门诊/药店）和出院存活标志 SQL：",
      template: `WITH demo AS (
    SELECT 'M1' AS mdtrt_id, '21' AS med_type, '1' AS dscg_way
    UNION ALL SELECT 'M2', '21', '5'
    UNION ALL SELECT 'M3', '13', NULL
    UNION ALL SELECT 'M4', '41', NULL
)
SELECT
    mdtrt_id,
    CASE
        WHEN med_type {{0}} ('21', '26', '9938') THEN 'INP'
        WHEN med_type = '13' THEN 'ER'
        WHEN med_type IN ('11', '12', '14') THEN 'OUTP'
        WHEN med_type = '{{1}}' THEN 'PHARMACY'
        ELSE 'OTHER'
    END AS "就诊场景",
    CASE WHEN {{2}}(dscg_way, '') = '{{3}}' THEN 0 ELSE 1 END AS "出院存活标志"
FROM demo;`,
      answers: ["IN", "41", "COALESCE", "5"],
      wordBank: ["IN", "41", "COALESCE", "5", "NULLIF", "14"]
    },
    freeCode: {
      prompt: "进阶实战：把 med_type 转为 INP/ER/OUTP/PHARMACY，并用 COALESCE 安全生成“出院存活标志”（死亡为 0，否则为 1）。",
      starter: `WITH demo AS (
    SELECT 'M1' AS mdtrt_id, '21' AS med_type, '1' AS dscg_way
    UNION ALL SELECT 'M2', '21', '5'
    UNION ALL SELECT 'M3', '13', NULL
    UNION ALL SELECT 'M4', '41', NULL
)
SELECT
    mdtrt_id,
    CASE
        -- 映射 INP / ER / OUTP / PHARMACY
        
        ELSE 'OTHER'
    END AS "就诊场景",
    -- 用 COALESCE 判断 dscg_way = '5'
    
FROM demo;`,
      solution: `WITH demo AS (
    SELECT 'M1' AS mdtrt_id, '21' AS med_type, '1' AS dscg_way
    UNION ALL SELECT 'M2', '21', '5'
    UNION ALL SELECT 'M3', '13', NULL
    UNION ALL SELECT 'M4', '41', NULL
)
SELECT
    mdtrt_id,
    CASE
        WHEN med_type IN ('21', '26', '9938') THEN 'INP'
        WHEN med_type = '13' THEN 'ER'
        WHEN med_type IN ('11', '12', '14') THEN 'OUTP'
        WHEN med_type = '41' THEN 'PHARMACY'
        ELSE 'OTHER'
    END AS "就诊场景",
    CASE WHEN COALESCE(dscg_way, '') = '5' THEN 0 ELSE 1 END AS "出院存活标志"
FROM demo;`,
      checks: [
        {
          test: (sql) => /'21'/.test(sql) && /'INP'/.test(sql),
          err: "请映射住院类别（med_type IN ('21', '26', '9938') -> 'INP'）。"
        },
        {
          test: (sql) => /'41'/.test(sql) && /'PHARMACY'/.test(sql),
          err: "别忘了定点药店购药（med_type = '41' -> 'PHARMACY'）。"
        },
        {
          test: (sql) => /COALESCE\s*\(\s*dscg_way\s*,/i.test(sql),
          err: "判断 dscg_way 时请包上 COALESCE(dscg_way, '') 防 NULL 陷阱！"
        },
        {
          test: (sql) => /'5'/.test(sql),
          err: "医保字典里离院死亡码值是 '5'。"
        }
      ]
    },
    preview: {
      columns: ["mdtrt_id", "就诊场景", "出院存活标志"],
      rows: [
        ["M1", "INP", "1"],
        ["M2", "INP", "0"],
        ["M3", "ER", "1"],
        ["M4", "PHARMACY", "1"]
      ]
    }
  },

  {
    id: "L6",
    shortTitle: "第 6 关 · ★先汇总再 JOIN★",
    title: "第 6 关：★防膨胀神技★ 明细先汇总再 LEFT JOIN",
    xp: 130,
    mustKnow: true,
    type: "sql",
    desc: "1 次住院在费用明细表有 3 条药，直接 LEFT JOIN 会把 2 行炸成 4 行！学会先 GROUP BY 压扁成 1 行再横着拼。",
    learn: {
      summary: "LEFT JOIN（横着拼，像 Excel 的 VLOOKUP）有个死脾气：左表 M1 如果在右表对上 3 条药，就会把自己复制 3 遍，加上没用药的 M2 变成 3+1=4 行！后面算住院次数全盘皆错！",
      mantra: "关联口诀：右表一对多，先 GROUP BY 压成一；主表放左边一路 LEFT JOIN，v./f. 别名防重名，最后 COALESCE 补 0！",
      plainSummary: "先把右表抗生素明细 fee_detail 按每次就诊 mdtrt_id 分组压扁成“每次就诊只有 1 行”的草稿表 fee_agg（只有 M1 一行：用了=1、共 3 条），再把不能丢的主表 visits（小名 v）放左边横着拼上 f（LEFT JOIN），最后用 COALESCE 把没用药的 M2 产生的 NULL 补成 0，确保 2 次住院拼完依然稳稳是 2 行！",
      points: [
        "v.mdtrt_id 里的 v. 是表别名（FROM visits v），因为左表 v 和右表 f 都有 mdtrt_id，加上 v. 就像“张三家的猫”，防止重名报错。",
        "多个 WITH 草稿表（CTE）之间用逗号 , 隔开，最后一个 ) 后面绝不加逗号！",
        "A LEFT JOIN B 和 B RIGHT JOIN A 结果一样，但行业 99% 只写 LEFT JOIN：永远把不能丢的主表放左边。"
      ],
      badCode: "-- ❌ 直接连明细表：M1 复制 3 遍 + M2 1 行 = 膨胀成 4 行！\nSELECT v.mdtrt_id, f.drug_name\nFROM visits v\nLEFT JOIN fee_detail f ON v.mdtrt_id = f.mdtrt_id;",
      goodCode: "-- ✅ 先在 CTE 里 GROUP BY 压成 1 行，再 LEFT JOIN，结果稳稳保持 2 行！\nWITH fee_agg AS (\n  SELECT mdtrt_id, 1 AS has_abx, COUNT(*) AS abx_lines\n  FROM fee_detail GROUP BY mdtrt_id\n)\nSELECT v.mdtrt_id, COALESCE(f.has_abx, 0) AS \"是否用抗生素\"\nFROM visits v LEFT JOIN fee_agg f ON v.mdtrt_id = f.mdtrt_id;"
    },
    cloze: {
      prompt: "补全“先汇总明细再 LEFT JOIN”的标准防膨胀模板：",
      template: `WITH visits AS (
    SELECT 'M1' AS mdtrt_id, 'P01' AS certno
    UNION ALL SELECT 'M2', 'P02'
),
fee_detail AS (
    SELECT 'M1' AS mdtrt_id, '头孢呋辛' AS drug_name
    UNION ALL SELECT 'M1', '左氧氟沙星'
    UNION ALL SELECT 'M1', '莫西沙星'
),
fee_agg AS (
    SELECT
        mdtrt_id,
        1 AS has_abx,
        COUNT(*) AS abx_lines
    FROM fee_detail
    {{0}} mdtrt_id
)
SELECT
    v.mdtrt_id,
    v.certno,
    {{1}}(f.has_abx, 0) AS "是否用抗生素",
    COALESCE(f.abx_lines, 0) AS "抗生素条数"
FROM visits v
{{2}} fee_agg f
  ON {{3}};`,
      answers: ["GROUP BY", "COALESCE", "LEFT JOIN", "v.mdtrt_id = f.mdtrt_id"],
      wordBank: ["GROUP BY", "COALESCE", "LEFT JOIN", "v.mdtrt_id = f.mdtrt_id", "INNER JOIN", "PARTITION BY"]
    },
    freeCode: {
      prompt: "进阶实战：先把 fee_detail 按 mdtrt_id 压成 fee_agg，再 LEFT JOIN 到 visits 上，保证结果仍为 2 行且 NULL 补 0。",
      starter: `WITH visits AS (
    SELECT 'M1' AS mdtrt_id, 'P01' AS certno
    UNION ALL SELECT 'M2', 'P02'
),
fee_detail AS (
    SELECT 'M1' AS mdtrt_id, '头孢呋辛' AS drug_name
    UNION ALL SELECT 'M1', '左氧氟沙星'
    UNION ALL SELECT 'M1', '莫西沙星'
),
fee_agg AS (
    -- 先把右表按 mdtrt_id 汇总成 1 行
    
)
SELECT
    v.mdtrt_id,
    v.certno,
    -- 关联 fee_agg 并把 NULL 补成 0
    
FROM visits v
-- 写 LEFT JOIN
;`,
      solution: `WITH visits AS (
    SELECT 'M1' AS mdtrt_id, 'P01' AS certno
    UNION ALL SELECT 'M2', 'P02'
),
fee_detail AS (
    SELECT 'M1' AS mdtrt_id, '头孢呋辛' AS drug_name
    UNION ALL SELECT 'M1', '左氧氟沙星'
    UNION ALL SELECT 'M1', '莫西沙星'
),
fee_agg AS (
    SELECT
        mdtrt_id,
        1 AS has_abx,
        COUNT(*) AS abx_lines
    FROM fee_detail
    GROUP BY mdtrt_id
)
SELECT
    v.mdtrt_id,
    v.certno,
    COALESCE(f.has_abx, 0) AS "是否用抗生素",
    COALESCE(f.abx_lines, 0) AS "抗生素条数"
FROM visits v
LEFT JOIN fee_agg f
  ON v.mdtrt_id = f.mdtrt_id;`,
      checks: [
        {
          test: (sql) => /GROUP\s+BY\s+mdtrt_id/i.test(sql),
          err: "fee_agg 里必须先按 mdtrt_id 做 GROUP BY 压成 1 行！"
        },
        {
          test: (sql) => /LEFT\s+JOIN\s+fee_agg/i.test(sql),
          err: "主查询应该 LEFT JOIN fee_agg（注意不是直接连 fee_detail，也不是 INNER JOIN 否则会丢掉 M2）。"
        },
        {
          test: (sql) => /COALESCE\s*\(/i.test(sql),
          err: "记得用 COALESCE(f.has_abx, 0) 把没用药患者的 NULL 转成 0。"
        },
        {
          test: (sql) => /ON\s+v\.mdtrt_id\s*=\s*f\.mdtrt_id/i.test(sql),
          err: "请检查关联条件：ON v.mdtrt_id = f.mdtrt_id。"
        }
      ]
    },
    preview: {
      columns: ["mdtrt_id", "certno", "是否用抗生素", "抗生素条数"],
      rows: [
        ["M1", "P01", "1", "3"],
        ["M2", "P02", "0", "0"]
      ]
    }
  },

  {
    id: "L7",
    shortTitle: "第 7 关 · Boss 报错急救室",
    title: "第 7 关（Boss 战）：机房报错急救室 & 免导 log 速记策略",
    xp: 150,
    mustKnow: true,
    type: "quiz",
    desc: "真进机房遇到满屏红字别慌！涵盖 Databend 4 大报错 + RStudio Java heap space + 什么时候立刻回 1-228 办公室记录！",
    learn: {
      summary: "机房导出 log 要走管理员审核太慢太麻烦！学会 30 秒判断：小拼写现场改或问 4B 模型；遇到 OOM / 连续报错 2 次 / 4B 超过 2 分钟修不好，立刻脑记【代码块编号 + 核心英文词】，走两步回 1-228 用本网站的【办公室速记卡】一键粘给我！",
      mantra: "报错速记：Object not found 查表名/库前缀；Column not found 查列名/双引号；Cast error 换 TRY_CAST；Memory limit 缩单月；Java heap space 加 -Xmx8g！",
      plainSummary: "把我们整套代码按 00-M1、02-N1~N4、03-A1~A2、04R-DB 编好号后，你在机房根本不用背长日志，只要脑子里记下“02-N4 报了 Memory limit”，回 1-228 点两下发给我，我对照同版代码立刻就能给你精确修复！",
      points: [
        "Table / Object not found → 查是否忘了加 kfly_fjcdc. 前缀，或回【数据管理】核对该表是否已开通。",
        "Column not found → 查列名拼写（如 prd_days vs medc_days）或中文别名是否忘加英文双引号。",
        "Memory limit exceeded → 巨表 table227322 忘加日期范围，或没先 JOIN 队列就跑窗口函数（v3 已优化！）。",
        "Java heap space（RStudio 专属坑！）→ RJDBC 默认 Java 内存太小，必须在 library(RJDBC) 前运行 options(java.parameters = '-Xmx8g')。"
      ],
      badCode: "-- ❌ RStudio 里没设 Java 堆内存直接读大表 → Java heap space 报错！\nlibrary(RJDBC)\ndf <- dbGetQuery(con, 'SELECT * FROM kfly_fjcdc.table227333')",
      goodCode: "-- ✅ 先扩大 Java 堆内存 + 只读自己落盘的 thu_resp_* 窄表\noptions(java.parameters = \"-Xmx8g\")\nlibrary(DBI); library(RJDBC)\ndf <- dbGetQuery(con, 'SELECT * FROM \"kfly_fjcdc\".\"thu_resp_yb_seed\"')"
    },
    questions: [
      {
        q: "1. 你在机房 RStudio Server 用 `dbGetQuery()` 读取刚落盘的表时，控制台突然飙红：`java.lang.OutOfMemoryError: Java heap space`。最直接的解法是？",
        options: [
          "把表名改成小写",
          "在加载 library(RJDBC) 之前加上 options(java.parameters = \"-Xmx8g\") 并重启 R Session，且只读取筛选后的 thu_resp_* 窄表",
          "把电脑重启",
          "把 SQL 里的 TRY_CAST 改成 CAST"
        ],
        answer: 1,
        explain: "指引第 29 页真实踩过的坑！rJava 默认只给 512MB 内存，必须在 library(RJDBC) 之前写 options(java.parameters = \"-Xmx8g\")。"
      },
      {
        q: "2. 跑 `00-M4`（医保费用明细表 `kfly_fjcdc.table227322`）时报错 `Memory limit exceeded`，最应该立刻检查什么？",
        options: [
          "是不是不小心把 2024-01 单月日期 WHERE 条件删掉了",
          "是不是触发了安全报警",
          "是不是忘了做增量抓取",
          "是不是中文别名太长"
        ],
        answer: 0,
        explain: "table227322 是亿级巨表！摸底探查必须锁定单月（2024-01-01 到 2024-01-31），正式抽数在 02-N4 也要先连小就诊表再跑正则和去重。"
      },
      {
        q: "3. 作业开发里 `02-N4` 节点变红，你把摘要贴给机房 4B 模型（Gemma4）等了 3 分钟还没修好。为了省时间、不用走繁琐的审核导 log，最聪明的做法是？",
        options: [
          "在机房继续死磕 1 小时直到修好",
          "拿手机拍屏幕带回 1-228",
          "脑子里只记 4 件事（代码块编号 02-N4 + 报错英文核心词 + 涉及表/列 + 是否手改过），走两步回 1-228 填速记卡发给我",
          "申请管理员走审核把几百行 log 导出来"
        ],
        answer: 2,
        explain: "完全正确！机房严禁拍照，走审核导 log 又太慢；因为 1-228 有完全同版的 v3 代码，你只要记住【代码块编号 + 核心英文词】，回办公室 30 秒粘给我就能秒修！"
      },
      {
        q: "4. 跑 `02-N1` 时报错 `Unknown column 'medc_days'`，应该去哪里确认真实列名？",
        options: [
          "在 SQL 开发里跑 DESCRIBE kfly_fjcdc.table227322",
          "去【数据管理 → 点开具体表 → 字段】核对（医保费用表用药天数叫 prd_days，医院医嘱表才叫 medc_days）",
          "随便猜一个新列名继续试",
          "把这一列直接删掉不管"
        ],
        answer: 1,
        explain: "医保费用表用药天数固定叫 prd_days，医院医嘱表才叫 medc_days；随时可去【数据管理】点开表查看真实字段名。"
      }
    ]
  }
];

// v3 代码块目录（与 05_1-228办公室作战手册 100% 对应）
window.DOJO_BLOCKS = [
  { id: "00-M1", file: "00_一键摸底SQL", entry: "SQL开发", desc: "查 kfly_fjcdc 全库表清单 + 是否含 default_update_time" },
  { id: "00-M2", file: "00_一键摸底SQL", entry: "SQL开发", desc: "table263682 年份范围 + 新旧重复率 + COPD/哮喘体量" },
  { id: "00-M3", file: "00_一键摸底SQL", entry: "SQL开发", desc: "table227333 2024 年 med_type 分布与重复率" },
  { id: "00-M4", file: "00_一键摸底SQL", entry: "SQL开发", desc: "table227322（仅扫 2024-01 单月）吸入药/通气 Top 50" },
  { id: "00-M5", file: "00_一键摸底SQL", entry: "SQL开发", desc: "case_base_info 与 case_operate_record 摸底" },
  { id: "01-2.1~2.5", file: "01_audit_深查", entry: "SQL开发", desc: "确认医院表开通后：肺功能/血气/住院医嘱文本分布" },
  { id: "02-N1", file: "02_extract_医保", entry: "作业开发(节点1)", desc: "建表 kfly_fjcdc.thu_resp_yb_seed（患者种子，一人一行）" },
  { id: "02-N2", file: "02_extract_医保", entry: "作业开发(节点2)", desc: "建表 kfly_fjcdc.thu_resp_yb_visit（2022–2024 小就诊表）" },
  { id: "02-N3", file: "02_extract_医保", entry: "作业开发(节点3)", desc: "建表 kfly_fjcdc.thu_resp_yb_visit_diag（就诊级诊断标记）" },
  { id: "02-N4", file: "02_extract_医保", entry: "作业开发(节点4)", desc: "建表 kfly_fjcdc.thu_resp_yb_fee_cohort（费用明细窄表）" },
  { id: "03-A1", file: "03_extract_医疗", entry: "作业开发(节点A1)", desc: "建表 kfly_fjcdc.thu_resp_case_visits（病案住院呼吸队列）" },
  { id: "03-A2", file: "03_extract_医疗", entry: "作业开发(节点A2)", desc: "建表 kfly_fjcdc.thu_resp_case_ops（2024 通气/肺康复操作）" },
  { id: "03-B1~B4", file: "03_extract_医疗", entry: "作业开发(第二梯队)", desc: "医院桥接/肺功能/血气/医嘱（仅在确认开通后连线）" },
  { id: "挂表-增量抓取", file: "平台操作", entry: "数据管理→增量抓取", desc: "勾选新生成的 thu_resp_* 表挂出，供 RStudio 读取" },
  { id: "04R-DB", file: "04_R_主分析", entry: "RStudio Server", desc: "加载 -Xmx8g + DBI/RJDBC 连接 kfly_fjcdc 并读表" },
  { id: "04R-RUN", file: "04_R_主分析", entry: "RStudio Server", desc: "运行临床规则，输出 Lancet 7项 & Markov 3项 PIN 和 w0" }
];

// 常见报错速查字典（点选即显示原因与建议）
window.DOJO_ERROR_TYPES = [
  {
    id: "object_not_found",
    label: "Table / Object not found",
    cause: "表名不存在、忘了加 kfly_fjcdc. 库前缀、或该表尚未给项目组开通（或建完表忘了做【增量抓取】）。",
    action: "先去【数据管理】搜表名确认是否存在；若不存在，记下代码块编号 + 缺哪张表，回 1-228 发我调整。"
  },
  {
    id: "column_not_found",
    label: "Column / Unknown column",
    cause: "列名拼写不一致（如 prd_days 写成 medc_days）、外层用了里层没 SELECT 出来的列、或中文别名忘了加英文双引号。",
    action: "去【数据管理 → 点开表 → 字段】看真实列名；10 秒能改就现场改，改不准就记下报错列名回 1-228 发我。"
  },
  {
    id: "cast_error",
    label: "Cast / Parse error",
    cause: "文本列里混入了脏日期（如 '2024/99/99'）或非数字字符，遇到裸 CAST 直接炸掉。",
    action: "立刻把对应的 CAST(...) 全部换成 TRY_CAST(...)！"
  },
  {
    id: "oom_timeout",
    label: "Memory limit / Timeout",
    cause: "扫描亿级巨表（如 table227322）时间跨度太大，或两张大表直接 JOIN 没先缩小队列。",
    action: "不要硬等！立刻回 1-228 记下是哪个节点超限（如 02-N4），我帮你把年份拆成 2024 单年或再拆一步落盘。"
  },
  {
    id: "java_heap",
    label: "Java heap space (RStudio)",
    cause: "RStudio Server 里 RJDBC 默认只给 512MB Java 内存，读稍大的表直接爆内存。",
    action: "重启 R Session，确保第 1 行 options(java.parameters = \"-Xmx8g\") 在 library(RJDBC) 之前运行；若还爆，回 1-228 让我改成按列读取。"
  },
  {
    id: "syntax_error",
    label: "Syntax error (语法/标点)",
    cause: "常见原因：混入中文括号/引号、FROM 前多了一个逗号、多个 CTE 之间漏逗号、COUNTIF 漏了下划线、NULL LAST 漏了 S。",
    action: "先贴给机房 4B 模型（Gemma4）修；如果 2 分钟没修好，记下代码块编号 + 报错附近关键词回 1-228 发我。"
  },
  {
    id: "zero_rows",
    label: "结果 0 行 / 行数异常膨胀",
    cause: "0 行常因日期格式/字典码值不匹配或未做 COALESCE 防 NULL 误删；行数膨胀常因右表一对多未先 GROUP BY 压扁。",
    action: "记下代码块编号和实际跑出来的行数，回 1-228 发我立刻排查！"
  }
];

// 工具箱：高频表、库规范与医保官方字典数据
window.DOJO_DICTIONARY = [
  { category: "库与命名规范", code: "kfly_fjcdc", meaning: "项目组共用数据库名", note: "5个账号共用！源表加 kfly_fjcdc.；自己建表加 kfly_fjcdc.thu_resp_* 防撞表" },
  { category: "平台隐藏字段", code: "default_update_time", meaning: "平台自动注入的记录更新时间", note: "不在数据目录里但平台上有，可作为 updt_time 去重的兜底排序列" },
  { category: "RStudio 防爆", code: "-Xmx8g", meaning: "Java 堆内存扩大至 8G", note: "必须在 library(RJDBC) 前写 options(java.parameters = \"-Xmx8g\")，防 Java heap space" },
  { category: "高频表", code: "kfly_fjcdc.table263682", meaning: "医保诊断表", note: "主键 diag_info_id；时间 diag_time；过滤 vali_flag='1' AND COALESCE(deleted,'0')<>'1'" },
  { category: "高频表", code: "kfly_fjcdc.table227333", meaning: "医保就诊主表", note: "主键 mdtrt_id；时间 begntime；类别 med_type；离院 dscg_way；去重按 updt_time DESC NULLS LAST" },
  { category: "高频表", code: "kfly_fjcdc.table227322", meaning: "医保费用明细表（巨表！）", note: "时间 fee_ocur_time；目录名 hilist_name / medins_list_name；用药天数 prd_days；摸底只扫单月！" },
  { category: "高频表", code: "kfly_fjcdc.case_base_info", meaning: "病案首页（已确认开通）", note: "就诊三键：uscid, patient_no, mdtrt_sn；入院时间 adm_time；离院 leave_hos_type_name" },
  { category: "高频表", code: "kfly_fjcdc.case_operate_record", meaning: "病案手术操作表（已确认开通）", note: "操作时间 oprn_time；无创通气 93.90 / 93.91；有创插管通气 96.04 / 96.7" },
  { category: "死亡信息(可选)", code: "kfly_fjcdc.b01_swxx", meaning: "全省死亡信息（无死因ICD）", note: "指引第12页确认字段：身份证号 sfzhm、死亡日期 swrq、死亡原因 swyy" },
  { category: "医保字典 med_type", code: "11 / 12 / 14", meaning: "普通门诊 / 门诊挂号 / 门慢门特", note: "归类为 OUTP" },
  { category: "医保字典 med_type", code: "13", meaning: "急诊", note: "归类为 ER" },
  { category: "医保字典 med_type", code: "21 / 26 / 52 / 9938 / 9939 / 9940", meaning: "普通/单病种/生育/择日/意外住院", note: "归类为 INP" },
  { category: "医保字典 med_type", code: "41", meaning: "定点药店购药", note: "归类为 PHARMACY（吸入药维持治疗很重要！）" },
  { category: "医保字典 dscg_way", code: "5", meaning: "离院方式：死亡", note: "过滤存活必须写 COALESCE(dscg_way, '') <> '5'，否则门诊/药店 NULL 会被误删！" },
  { category: "病种编码 ICD-10", code: "^J4[1-4]", meaning: "COPD（慢性阻塞性肺疾病）", note: "配合中文：慢阻肺|慢性阻塞性肺|COPD" },
  { category: "病种编码 ICD-10", code: "^J4[5-6]", meaning: "Asthma（支气管哮喘）", note: "配合中文：哮喘" },
  { category: "手术编码 ICD-9-CM-3", code: "93.90 / 93.91", meaning: "无创机械通气（NIV）", note: "正则写 ^(93\\\\.90|93\\\\.91)" },
  { category: "手术编码 ICD-9-CM-3", code: "96.04 / 96.7", meaning: "气管插管 / 有创机械通气（IMV）", note: "正则写 ^(96\\\\.04|96\\\\.7)" }
];
