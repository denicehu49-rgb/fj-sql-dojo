// 8 大闯关关卡 + 高频表/字典数据（全部紧扣福建三医数据平台 Databend 实战）
window.DOJO_LEVELS = [
  {
    id: "L0",
    shortTitle: "第 0 关 · 机房生存红线",
    title: "第 0 关：1-229 机房生存红线与入口分工",
    xp: 80,
    mustKnow: true,
    type: "quiz",
    desc: "进机房前 10 秒必背！分清哪些绝对不能带、哪些绝对不能查、以及去哪里看字段/跑计数/建表。",
    learn: {
      summary: "进 1-229 机房不需要死背长代码（代码用 RTX 导入），但必须把 4 条红线和 4 个平台入口刻在脑子里，避免触发报警或跑错地方干着急。",
      mantra: "红线口诀：不带纸笔手机、不查特定人/院；看字段去【数据管理】、跑计数去【SQL开发】、落盘建表去【作业开发】+【增量抓取】！",
      points: [
        "物品红线：手机、电脑、纸、笔全部留在 1-228（机房 2 个摄像头实时抓拍报警）。",
        "查询红线：绝不写任何查特定医院名、特定姓名、特定身份证号的 SQL（系统即时报警）。",
        "入口分工：SQL 开发不支持 DESCRIBE 输出，看列名直接去【数据管理 → 点开具体表】；SQL 开发只能 print 不能建表。",
        "建表落盘：去【作业开发 → 通用混合编排作业 → 拖 databend 算子连线】，跑完再去【数据管理 → 增量抓取】挂出新表。",
        "代码搬运：在 1-228 改好 .sql / .R，发管理员经【腾讯通 RTX】导入云桌面账号（fjcdc00x），不用硬背！"
      ],
      badCode: "-- ❌ 危险示例（会触发报警或无输出）\nDESCRIBE table263682;\nSELECT * FROM table227333 WHERE psn_name = '张三';",
      goodCode: "-- ✅ 安全摸底（汇总计数 + 查当前库表清单）\nSELECT table_name AS \"真实表名\", COUNT(*) AS \"字段数\"\nFROM information_schema.columns\nWHERE table_schema = current_database()\nGROUP BY table_name;"
    },
    questions: [
      {
        q: "1. 在机房【SQL 开发】窗口里敲了 `DESCRIBE table263682;` 却看不到字段列表，你应该去哪里看表有哪些列？",
        options: [
          "多跑几次 DESCRIBE，等系统刷新",
          "去【数据管理 → 点击具体数据集/表】直接查看，或查 information_schema.columns",
          "用手机拍一张电脑上的 Excel 字段表带进机房",
          "直接 SELECT * FROM table263682 不加 LIMIT 全表拉出来看"
        ],
        answer: 1,
        explain: "福建平台的【SQL 开发】不支持 DESCRIBE 输出，看表结构最快的办法是去【数据管理】点开具体表，或者查 information_schema.columns。"
      },
      {
        q: "2. 以下哪条 SQL 在 1-229 机房里属于【绝对红线】，一跑就可能触发大数据集团报警？",
        options: [
          "按 YEAR(TRY_CAST(diag_time AS DATE)) 统计 COPD 每年行数",
          "按 med_type 分组统计 2024 年急诊和住院人次",
          "WHERE certno = '35010219800101xxxx' 查某位患者的住院明细",
          "查 2024 年 1 月吸入药 hilist_name 的 Top 50 频次"
        ],
        answer: 2,
        explain: "严禁查询任何特定医院名、特定姓名、特定身份证号！所有探查都只做群体汇总或字典分布。"
      },
      {
        q: "3. 你在【作业开发】里连线跑完了 `02_extract` 生成了一张新结果表，接下来必须多做哪一步，别的模块才能看到这张新表？",
        options: [
          "去【数据管理 → 增量抓取】把新表挂出来",
          "重启云桌面电脑",
          "把表名改成中文",
          "在 SQL 开发里重新跑一遍 CREATE TABLE"
        ],
        answer: 0,
        explain: "在【作业开发】用 databend 算子落盘建表后，必须去【数据管理 → 增量抓取】，新表才会显示在目录里供后续使用。"
      },
      {
        q: "4. 在 1-228 办公室写好了 100 行的 SQL 抽数脚本，怎么弄进 1-229 机房最省心？",
        options: [
          "背下来进机房从头手敲",
          "抄在草稿纸上带进机房",
          "发给管理员通过【腾讯通 RTX】导入自己的云桌面账号（fjcdc00x）",
          "用 U 盘插到机房电脑上"
        ],
        answer: 2,
        explain: "机房严禁带纸笔和私人物品，也不需要硬背代码！通过管理员用 RTX 导入云桌面即可，我们练 SQL 是为了现场能快速微调报错。"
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
    desc: "医保诊断表 table263682 的 diag_time 常混有空格和乱码日期，学会安全转 DATE 并统计空白/坏日期数。",
    learn: {
      summary: "真实医保/医疗库里的日期常以文本形式存储，夹杂纯空格（'   '）或非法日期（'2024/99/99'）。如果直接用 CAST，只要 1000 万行里有 1 行脏数据，整条 SQL 就会瞬间报错中断！",
      mantra: "防炸口诀：文本转日期/数字，永远写 TRY_CAST，绝不写 CAST；去空格判空用 NULLIF(TRIM(x), '')；条件计数用 COUNT_IF(...)！",
      points: [
        "TRIM(diag_time) 先去掉首尾空格；NULLIF(..., '') 把空字符串变成真正的 NULL。",
        "TRY_CAST(x AS DATE) 遇到合法日期正常转换，遇到 '2024/99/99' 会温柔地返回 NULL 而不会报错。",
        "原值非空（raw_val IS NOT NULL）但转型后为空（dt IS NULL），就是被我们抓出来的【坏日期】！",
        "Databend 支持好用的 COUNT_IF(条件)，比写一堆 SUM(CASE WHEN ...) 清爽得多；中文别名记得用双引号 \"...\" 包起来。"
      ],
      badCode: "-- ❌ 一行脏数据就会让整条 SQL 炸掉（Cast / Parse error）\nSELECT CAST(diag_time AS DATE) AS dt\nFROM table263682;",
      goodCode: "-- ✅ 先去空格转 NULL，再用 TRY_CAST 安全转型\nSELECT\n  NULLIF(TRIM(diag_time), '') AS raw_val,\n  TRY_CAST(NULLIF(TRIM(diag_time), '') AS DATE) AS dt\nFROM table263682;"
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
      wordBank: ["NULLIF", "TRY_CAST", "COUNT_IF", "BETWEEN", "CAST", "COALESCE"]
    },
    freeCode: {
      prompt: "进阶实战：不看提示，补全下面这段 SQL，把 diag_time 安全转成 DATE 并统计总行数、空白数、坏日期数、2024 有效数。",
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
          test: (sql) => !/(?<![A-Z_])CAST\s*\(/i.test(sql),
          err: "【机房报错预警】检测到你写了裸 CAST(...)！遇到 '2024/99/99' 会直接抛出 Cast error，请改成 TRY_CAST(...)。"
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
          test: (sql) => /COUNT_IF\s*\(/i.test(sql),
          err: "建议使用 Databend 的 COUNT_IF(...) 来统计空白数、坏日期数和 2024 有效数。"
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
    desc: "课题核心指标之一就是算基线覆盖率（w0），学会防整数截断（乘 100.0）与防除零报错（NULLIF）。",
    learn: {
      summary: "在 SQL 里直接写 `分子 / 分母` 有两大经典坑：① 整数除以整数可能直接截断成 0；② 某个冷门分组里分母恰好为 0 时，整条查询会直接报 Division by zero 错误！",
      mantra: "比例口诀：永远写成 ROUND(100.0 * 分子 / NULLIF(分母, 0), 2) —— 100.0 保小数，NULLIF 防除零！",
      points: [
        "100.0 * 分子：写成带小数点的 100.0，强制转为浮点数运算，避免整数除法丢小数。",
        "NULLIF(COUNT(*), 0)：如果分母是 0 就返回 NULL，SQL 除以 NULL 只会温柔地得到 NULL，不会崩。",
        "SUM(CASE WHEN has_abx = 1 THEN 1 ELSE 0 END)：最通用的条件计数写法，Databend/R/MySQL 全通用。",
        "按医疗类别分组别忘了写 GROUP BY med_type。"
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
      summary: "这是进机房最核心的【救命招】！平台数据是叠加更新的，同一笔就诊 mdtrt_id = 'M001' 既可能有旧版本（出院存活），又有新修正版本（出院死亡）。不去重就会把一个人算成两次，甚至读到旧的错误状态！",
      mantra: "去重口诀：PARTITION BY 业务主键，ORDER BY 更新时间 DESC NULLS LAST，外层永远 WHERE rn = 1！",
      points: [
        "业务主键怎么写？医保就诊主表写 mdtrt_id；病案首页三键写 uscid, patient_no, mdtrt_sn。",
        "ORDER BY TRY_CAST(updt_time AS TIMESTAMP) DESC NULLS LAST：把最新的排第 1，同时防止 updt_time 为 NULL 的脏行排到前面抢了第 1 名！",
        "窗口函数 ROW_NUMBER() 不能直接写在 WHERE 里，所以一定要用 CTE（WITH ranked AS (...)）包一层，外层再写 WHERE rn = 1。"
      ],
      badCode: "-- ❌ 错误1：直接在 WHERE 里写窗口函数（语法报错）\n-- ❌ 错误2：忘了 NULLS LAST，导致空时间排成第 1 条\nSELECT * FROM demo WHERE ROW_NUMBER() OVER (...) = 1;",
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
          err: "强烈建议加上 NULLS LAST，防止空时间戳抢占 rn = 1！"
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
    desc: "一行正则代替十几个 LIKE！精准圈出 COPD（J41–J44）与哮喘（J45–J46），避开中文竖线空格坑。",
    learn: {
      summary: "查 ICD-10 编码或医保目录药品名时，写一堆 `LIKE '%...%' OR LIKE '%...%'` 又长又容易漏括号。Databend 里用 `REGEXP` 一行就能搞定！",
      mantra: "正则口诀：^ 表示开头，[1-4] 表示 1到4，| 表示“或者”——千万别在 | 两边多敲空格！",
      points: [
        "diag_code REGEXP '^J4[1-4]'：匹配以 J41、J42、J43、J44 开头的 COPD 相关编码（如 J44.100）。",
        "diag_code REGEXP '^J4[5-6]'：匹配以 J45、J46 开头的哮喘编码。",
        "中文多关键词用竖线 | 隔开：'慢阻肺|慢性阻塞性肺|COPD'。如果手滑写成 '慢阻肺 | 哮喘'，正则就会去匹配带空格的字，导致全漏掉！",
        "同理，在手术表查通气编码时，小数点在正则里要转义：`^(93\\\\.90|93\\\\.91|96\\\\.04|96\\\\.7)`。"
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
      summary: "当前第一阶段暂不涉及死因表，医保口径用 `dscg_way <> '5'` 暂代排除院内死亡。但门诊和定点药店记录的 `dscg_way` 往往是 `NULL`！在 SQL 三值逻辑里，`NULL <> '5'` 的结果不是 TRUE，而是 UNKNOWN，直接放进 WHERE 会把所有门诊和药店记录全误删！",
      mantra: "NULL 口诀：判断“不等于某值”时，永远包上 COALESCE(字段, '') <> '5'！",
      points: [
        "med_type 官方核心码值：'21'/'26'/'9938' = 住院(INP)；'13' = 急诊(ER)；'11'/'12'/'14' = 门诊/门慢门特(OUTP)；'41' = 定点药店购药(PHARMACY)。",
        "dscg_way = '5' 代表离院方式为“死亡”。",
        "COALESCE(dscg_way, '') 会把 NULL 兜底替换成空字符串 ''，这样 '' <> '5' 才是稳稳的 TRUE，门诊和药店记录就不会被误杀！",
        "同样地，排除逻辑删除行也要写 COALESCE(deleted, '0') <> '1'。"
      ],
      badCode: "-- ❌ 致命 Bug：门诊和药店的 dscg_way 是 NULL，会被 WHERE 全部误删！\nSELECT * FROM table227333 WHERE dscg_way <> '5';",
      goodCode: "-- ✅ 安全写法：用 COALESCE 兜底 NULL\nSELECT * FROM table227333 WHERE COALESCE(dscg_way, '') <> '5';"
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
    desc: "1 次住院在费用明细表有 3 条药，直接 LEFT JOIN 会把 1 次住院变 3 行！学会先 GROUP BY 压成 1 行再关联。",
    learn: {
      summary: "做课题最容易让老师抓狂的错误就是【行数膨胀】：左表 visits 有 2 次住院，右表 fee_detail 对 M1 有 3 条抗生素记录。如果直接 LEFT JOIN，结果会变成 4 行，M1 被重复算了 3 次，后面的住院人数、费用、覆盖率全盘皆错！",
      mantra: "关联口诀：右表一对多，先 GROUP BY 压成一；LEFT JOIN 完扫一眼总行数，绝不能比左表多！",
      points: [
        "先写一个 CTE `fee_agg`：按 `mdtrt_id` 做 `GROUP BY`，把多条药品明细压成“每次就诊 1 行”（如 `1 AS has_abx, COUNT(*) AS abx_lines`）。",
        "再用主表 `visits v LEFT JOIN fee_agg f ON v.mdtrt_id = f.mdtrt_id`。",
        "没用抗生素的 M2 关联后右侧会是 NULL，记得用 `COALESCE(f.has_abx, 0)` 填补为 0！"
      ],
      badCode: "-- ❌ 直接连明细表：2 行左表瞬间膨胀成 4 行，住院次数算错！\nSELECT v.mdtrt_id, f.drug_name\nFROM visits v\nLEFT JOIN fee_detail f ON v.mdtrt_id = f.mdtrt_id;",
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
    title: "第 7 关（Boss 战）：机房报错 4 步急救室",
    xp: 150,
    mustKnow: true,
    type: "quiz",
    desc: "真进机房遇到满屏红色英文报错别慌！用 4 道真实机房翻车现场题，练出 10 秒定位+自救的本能。",
    learn: {
      summary: "机房报错 90% 逃不出这 4 种核心英文词。记住自救 4 步：看英文关键词 → 现场改小处 → 搞不定贴给机房内置 4B 模型（Gemma4）→ 还搞不定只记【4 行求助卡】回 1-228 发我！",
      mantra: "报错速记：Object not found 查表名；Column not found 查列名/双引号；Cast error 换 TRY_CAST；Memory limit 缩到 1 个月或拆表！",
      points: [
        "Table / Object not found → 回【数据管理】核对真实表名和库前缀。",
        "Column not found → 查是否写错列名（如 prd_days 写成 medc_days），或中文别名忘了加双引号。",
        "Cast / Parse error → 遇到脏日期/非数字文本，立刻把 CAST 换成 TRY_CAST。",
        "Timeout / Memory limit exceeded → 扫描巨表（如 table227322 费用明细）忘了加日期 WHERE，或两张大表直接 JOIN；立刻缩到单月（如 2024-01-01 到 2024-01-31）或拆两步落表。"
      ],
      badCode: "-- ❌ 扫巨表 table227322 不加日期范围 → Memory limit exceeded\nSELECT * FROM table227322 WHERE hilist_name REGEXP '布地奈德';",
      goodCode: "-- ✅ 摸底巨表只扫 2024 年 1 月单月 + LIMIT 50\nSELECT hilist_name, COUNT(*) FROM table227322\nWHERE TRY_CAST(fee_ocur_time AS DATE) BETWEEN '2024-01-01' AND '2024-01-31'\n  AND hilist_name REGEXP '布地奈德'\nGROUP BY 1 LIMIT 50;"
    },
    questions: [
      {
        q: "1. 你在跑医保费用明细表 `table227322` 时，平台转了 2 分钟后报红：`Memory limit exceeded`（内存超限）。最应该立刻做什么？",
        options: [
          "把电脑重启再跑一遍",
          "加上单月日期过滤（如 2024-01-01 到 2024-01-31），或把两张大表 JOIN 拆成两步落表",
          "把 TRY_CAST 改成 CAST",
          "把所有中文别名都删掉"
        ],
        answer: 1,
        explain: "table227322 是亿级巨表！摸底探查必须先缩到单月（如 2024 年 1 月），正式抽数时在作业开发里分步落表再关联。"
      },
      {
        q: "2. 跑 `00_一键摸底SQL` 时报错：`Unknown column 'medc_days'`，最可能的原因是？",
        options: [
          "触发了机房安全报警",
          "表里真实列名其实是 prd_days（用药天数），去【数据管理】核对一下真实列名即可",
          "数据还没增量抓取",
          "网络断了"
        ],
        answer: 1,
        explain: "Column not found / Unknown column 就是列名拼写或字段名版本差异（或中文别名忘加双引号），去【数据管理】点开表看一眼真实字段名就行。"
      },
      {
        q: "3. 作业开发里某个节点变红，你双击看日志发现 `Parse error: cannot parse '2024/99/99' as Date`，怎么秒修？",
        options: [
          "把整张表删掉",
          "把对应的 CAST(... AS DATE) 全部换成 TRY_CAST(... AS DATE)",
          "把 WHERE 条件删掉",
          "联系管理员重装 Databend"
        ],
        answer: 1,
        explain: "看到 Cast / Parse error，条件反射把 CAST 换成 TRY_CAST！"
      },
      {
        q: "4. 某条复杂 SQL 连机房内置的 4B 模型（Gemma4）也没修好，你准备走回 1-228 办公室向我求助。脑子里只需要记住哪 4 件事（4 行求助卡）？",
        options: [
          "把几百行完整报错堆栈一字不差背下来",
          "①运行入口 ②目标表与动作 ③报错核心英文词 ④对应 1-228 同版脚本第几行及是否手改过",
          "只记“它报错了”就行",
          "把某位患者的身份证号记下来做测试样例"
        ],
        answer: 1,
        explain: "太棒了！这 4 行信息（入口、表与动作、核心英文词、脚本行号）足够我在 1-228 瞬间定位并给出修正版！"
      }
    ]
  }
];

// 工具箱：高频表与医保官方字典数据
window.DOJO_DICTIONARY = [
  { category: "高频表", code: "table263682", meaning: "医保诊断表", note: "主键 diag_info_id；时间 diag_time；编码 diag_code；过滤 vali_flag='1' AND COALESCE(deleted,'0')<>'1'" },
  { category: "高频表", code: "table227333", meaning: "医保就诊主表", note: "主键 mdtrt_id；时间 begntime；类别 med_type；离院 dscg_way；去重按 updt_time DESC NULLS LAST" },
  { category: "高频表", code: "table227322", meaning: "医保费用明细表（巨表！）", note: "时间 fee_ocur_time；目录名 hilist_name / medins_list_name；用药天数 prd_days；摸底只扫单月！" },
  { category: "高频表", code: "case_base_info", meaning: "病案首页（已确认开通）", note: "就诊三键：uscid, patient_no, mdtrt_sn；入院时间 adm_time；离院 leave_hos_type_name" },
  { category: "高频表", code: "case_operate_record", meaning: "病案手术操作表（已确认开通）", note: "操作时间 oprn_time；无创通气 93.90 / 93.91；有创插管通气 96.04 / 96.7" },
  { category: "医保字典 med_type", code: "11 / 12 / 14", meaning: "普通门诊 / 门诊挂号 / 门慢门特", note: "归类为 OUTP" },
  { category: "医保字典 med_type", code: "13", meaning: "急诊", note: "归类为 ER" },
  { category: "医保字典 med_type", code: "21 / 26 / 9938", meaning: "普通住院 / 单病种住院 / 特殊住院", note: "归类为 INP" },
  { category: "医保字典 med_type", code: "41", meaning: "定点药店购药", note: "归类为 PHARMACY（吸入药维持治疗很重要！）" },
  { category: "医保字典 dscg_way", code: "5", meaning: "离院方式：死亡", note: "过滤存活必须写 COALESCE(dscg_way, '') <> '5'，否则门诊/药店 NULL 会被误删！" },
  { category: "病种编码 ICD-10", code: "^J4[1-4]", meaning: "COPD（慢性阻塞性肺疾病）", note: "配合中文：慢阻肺|慢性阻塞性肺|COPD" },
  { category: "病种编码 ICD-10", code: "^J4[5-6]", meaning: "Asthma（支气管哮喘）", note: "配合中文：哮喘" },
  { category: "手术编码 ICD-9-CM-3", code: "93.90 / 93.91", meaning: "无创机械通气（NIV）", note: "正则写 ^(93\\.90|93\\.91)" },
  { category: "手术编码 ICD-9-CM-3", code: "96.04 / 96.7", meaning: "气管插管 / 有创机械通气（IMV）", note: "正则写 ^(96\\.04|96\\.7)" }
];
