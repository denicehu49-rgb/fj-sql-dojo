(function () {
  const STORAGE_KEY = "fj_sql_dojo_progress_v1";
  const THEME_KEY = "fj_sql_dojo_theme_v1";

  const LEVELS = window.DOJO_LEVELS || [];
  const DICT = window.DOJO_DICTIONARY || [];

  let state = {
    view: "level", // 'level' | 'cheatsheet' | 'dictionary' | 'logbook'
    currentLevelId: LEVELS[0]?.id || "L0",
    mode: "learn", // 'learn' | 'cloze' | 'code' | 'quiz'
    completed: {}, // { L0: true, ... }
    quizAnswers: {}, // { "L0-0": 1, ... }
    quizChecked: {} // { L0: true }
  };

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (saved && typeof saved === "object" && saved.completed) {
        state.completed = saved.completed;
      }
    } catch (_) {}
    if (localStorage.getItem(THEME_KEY) === "dark") {
      document.body.classList.add("dark");
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ completed: state.completed }));
    } catch (_) {}
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function calcStats() {
    let doneCount = 0;
    let xp = 0;
    LEVELS.forEach((lv) => {
      if (state.completed[lv.id]) {
        doneCount += 1;
        xp += lv.xp;
      }
    });
    let rank = "🌱 机房新手";
    if (doneCount >= 8) rank = "🏆 福建机房稳赢大师";
    else if (doneCount >= 6) rank = "🔥 SQL 抽数老手";
    else if (doneCount >= 3) rank = "⚡ 探查熟练工";
    else if (doneCount >= 1) rank = "🧭 初窥门径";
    return { doneCount, total: LEVELS.length, xp, rank };
  }

  function updateSidebar() {
    const { doneCount, total, xp, rank } = calcStats();
    document.getElementById("rank-title").textContent = rank;
    document.getElementById("xp-display").textContent = `${xp} XP`;
    document.getElementById("mobile-xp").textContent = `${xp} XP`;
    document.getElementById("progress-fill").style.width = `${Math.round((doneCount / total) * 100)}%`;
    document.getElementById("progress-text").textContent = `已通关 ${doneCount} / ${total} 关`;

    const listEl = document.getElementById("level-list");
    listEl.innerHTML = LEVELS.map((lv, idx) => {
      const done = !!state.completed[lv.id];
      const active = state.view === "level" && state.currentLevelId === lv.id;
      return `
        <button class="nav-item ${active ? "active" : ""} ${done ? "done" : ""}" data-level="${lv.id}">
          <span class="nav-status">${done ? "✓" : idx}</span>
          <span class="nav-label">${escapeHtml(lv.shortTitle)}</span>
          ${lv.mustKnow ? '<span class="nav-badge-star" title="高频必考">★</span>' : ""}
        </button>
      `;
    }).join("");

    listEl.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = "level";
        state.currentLevelId = btn.dataset.level;
        state.mode = "learn";
        closeMobileMenu();
        render();
      });
    });

    document.querySelectorAll(".tool-btn").forEach((btn) => {
      btn.classList.toggle("active", state.view === btn.dataset.view);
    });
  }

  function markLevelDone(levelId, bonusMsg) {
    const firstTime = !state.completed[levelId];
    state.completed[levelId] = true;
    saveProgress();
    updateSidebar();
    const lv = LEVELS.find((x) => x.id === levelId);
    if (firstTime && lv) {
      showToast(`🎉 通关 ${lv.shortTitle}！获得 +${lv.xp} XP`);
    } else if (bonusMsg) {
      showToast(bonusMsg);
    }
  }

  function goNextLevel(currentId) {
    const idx = LEVELS.findIndex((x) => x.id === currentId);
    if (idx >= 0 && idx < LEVELS.length - 1) {
      state.currentLevelId = LEVELS[idx + 1].id;
      state.mode = "learn";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      showToast("🏆 全部 8 关已通关！进机房稳稳的！");
    }
  }

  function renderPreviewTable(preview) {
    if (!preview) return "";
    const ths = preview.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join("");
    const trs = preview.rows
      .map((r) => `<tr>${r.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
      .join("");
    return `
      <div class="result-table-wrap">
        <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:6px;">📊 Databend 模拟执行结果预览：</div>
        <table class="data-table">
          <thead><tr>${ths}</tr></thead>
          <tbody>${trs}</tbody>
        </table>
      </div>
    `;
  }

  function renderLevel() {
    const lv = LEVELS.find((x) => x.id === state.currentLevelId) || LEVELS[0];
    const main = document.getElementById("main-stage");
    const isDone = !!state.completed[lv.id];

    const tabsHtml =
      lv.type === "quiz"
        ? `
        <div class="mode-tabs">
          <button class="mode-tab ${state.mode === "learn" ? "active" : ""}" data-mode="learn">① 1 分钟学知识点</button>
          <button class="mode-tab ${state.mode === "quiz" ? "active" : ""}" data-mode="quiz">② 实战情景闯关（${lv.questions.length} 题）</button>
        </div>`
        : `
        <div class="mode-tabs">
          <button class="mode-tab ${state.mode === "learn" ? "active" : ""}" data-mode="learn">① 1 分钟学知识点</button>
          <button class="mode-tab ${state.mode === "cloze" ? "active" : ""}" data-mode="cloze">② 轻松点选填空（推荐）</button>
          <button class="mode-tab ${state.mode === "code" ? "active" : ""}" data-mode="code">③ 进阶手敲 SQL</button>
        </div>`;

    let bodyHtml = "";
    if (state.mode === "learn") {
      bodyHtml = renderLearnTab(lv);
    } else if (state.mode === "quiz") {
      bodyHtml = renderQuizTab(lv);
    } else if (state.mode === "cloze") {
      bodyHtml = renderClozeTab(lv);
    } else if (state.mode === "code") {
      bodyHtml = renderFreeCodeTab(lv);
    }

    main.innerHTML = `
      <div class="stage-header">
        <div class="level-kicker">
          <span>${isDone ? "✅ 已通关" : "🎯 闯关中"}</span>
          <span>·</span>
          <span>奖励 ${lv.xp} XP</span>
          ${lv.mustKnow ? "<span>· ★ 机房必背</span>" : ""}
        </div>
        <h2>${escapeHtml(lv.title)}</h2>
        <p class="stage-desc">${escapeHtml(lv.desc)}</p>
      </div>
      ${tabsHtml}
      ${bodyHtml}
    `;

    main.querySelectorAll(".mode-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.mode;
        renderLevel();
      });
    });

    bindLevelEvents(lv);
  }

  function renderLearnTab(lv) {
    const l = lv.learn;
    const nextMode = lv.type === "quiz" ? "quiz" : "cloze";
    const nextLabel = lv.type === "quiz" ? "学会了，去情景闯关 →" : "学会了，去轻松填空闯关 →";
    return `
      <div class="card">
        <h3>💡 为什么机房里要学这个？</h3>
        <p>${escapeHtml(l.summary)}</p>
        <div class="mantra-box"><strong>⚡ 一句话口诀：</strong>${escapeHtml(l.mantra)}</div>
        <ul>
          ${l.points.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}
        </ul>
        <div class="compare-grid">
          <div class="compare-box bad">
            <div class="compare-title">❌ 机房常见踩坑写法</div>
            <pre class="code-block">${escapeHtml(l.badCode)}</pre>
          </div>
          <div class="compare-box good">
            <div class="compare-title">✅ 推荐稳妥写法</div>
            <pre class="code-block">${escapeHtml(l.goodCode)}</pre>
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" id="start-practice-btn" data-next="${nextMode}">${nextLabel}</button>
        </div>
      </div>
    `;
  }

  function renderClozeTab(lv) {
    const c = lv.cloze;
    // 把 {{0}} 替换成可输入/点击的 input
    const renderedTemplate = escapeHtml(c.template).replace(/\{\{(\d+)\}\}/g, (_, idx) => {
      const ansLen = Math.max(8, (c.answers[Number(idx)] || "").length + 2);
      return `<input type="text" class="cloze-input" data-blank="${idx}" placeholder="空 ${Number(idx) + 1}" style="width:${ansLen}ch" autocomplete="off" spellcheck="false" />`;
    });

    return `
      <div class="card">
        <h3>🧩 轻松填空闯关（不用硬背，点词块就能填！）</h3>
        <p style="margin-top:0;color:var(--text-muted);">${escapeHtml(c.prompt)}</p>
        <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:6px;">👇 点击词块自动填入下一个空位（也可以直接打字修改）：</div>
        <div class="word-bank" id="word-bank">
          ${c.wordBank.map((w) => `<button type="button" class="word-chip" data-word="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join("")}
        </div>
        <div class="cloze-code" id="cloze-code">${renderedTemplate}</div>
        <div class="btn-row">
          <button class="btn btn-primary" id="check-cloze-btn">▶ 运行检验</button>
          <button class="btn btn-secondary" id="fill-cloze-btn">👀 偷看参考答案</button>
          <button class="btn btn-secondary" id="clear-cloze-btn">↺ 清空重填</button>
        </div>
        <div id="cloze-feedback"></div>
      </div>
    `;
  }

  function renderFreeCodeTab(lv) {
    const f = lv.freeCode;
    return `
      <div class="card">
        <h3>⌨️ 进阶手敲实战（带 Databend 排雷检测）</h3>
        <p style="margin-top:0;color:var(--text-muted);">${escapeHtml(f.prompt)}</p>
        <textarea class="sql-editor" id="sql-editor" spellcheck="false">${escapeHtml(f.starter)}</textarea>
        <div class="btn-row">
          <button class="btn btn-primary" id="run-sql-btn">▶ 检测并模拟运行</button>
          <button class="btn btn-secondary" id="show-sol-btn">👀 填入标准参考代码</button>
          <button class="btn btn-secondary" id="reset-sql-btn">↺ 恢复初始模板</button>
        </div>
        <div id="code-feedback"></div>
      </div>
    `;
  }

  function renderQuizTab(lv) {
    const checked = !!state.quizChecked[lv.id];
    const itemsHtml = lv.questions
      .map((item, qIdx) => {
        const key = `${lv.id}-${qIdx}`;
        const picked = state.quizAnswers[key];
        const optsHtml = item.options
          .map((opt, oIdx) => {
            let cls = "quiz-opt";
            if (checked) {
              if (oIdx === item.answer) cls += " correct";
              else if (picked === oIdx) cls += " wrong";
            } else if (picked === oIdx) {
              cls += " selected";
            }
            return `<button type="button" class="${cls}" data-q="${qIdx}" data-o="${oIdx}">${String.fromCharCode(65 + oIdx)}. ${escapeHtml(opt)}</button>`;
          })
          .join("");
        return `
          <div class="quiz-item">
            <div class="quiz-q">${escapeHtml(item.q)}</div>
            <div class="quiz-options">${optsHtml}</div>
            ${checked ? `<div class="quiz-explain"><strong>解析：</strong>${escapeHtml(item.explain)}</div>` : ""}
          </div>
        `;
      })
      .join("");

    return `
      <div class="card">
        <h3>🎮 实战情景闯关</h3>
        ${itemsHtml}
        <div class="btn-row">
          <button class="btn btn-primary" id="submit-quiz-btn">✅ 提交判分</button>
          <button class="btn btn-secondary" id="retry-quiz-btn">↺ 重做本关</button>
        </div>
        <div id="quiz-feedback"></div>
      </div>
    `;
  }

  function normalizeSqlToken(s) {
    return String(s || "")
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();
  }

  function bindLevelEvents(lv) {
    const startBtn = document.getElementById("start-practice-btn");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        state.mode = startBtn.dataset.next;
        renderLevel();
      });
    }

    // 填空题交互
    if (state.mode === "cloze" && lv.cloze) {
      const inputs = Array.from(document.querySelectorAll(".cloze-input"));
      let activeInput = inputs[0] || null;
      inputs.forEach((inp) => {
        inp.addEventListener("focus", () => {
          activeInput = inp;
        });
      });

      document.querySelectorAll(".word-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          // 优先填第一个空着的，否则填当前焦点的
          const target = inputs.find((i) => !i.value.trim()) || activeInput || inputs[0];
          if (target) {
            target.value = chip.dataset.word;
            target.classList.remove("correct", "wrong");
            const nextEmpty = inputs.find((i) => !i.value.trim());
            if (nextEmpty) nextEmpty.focus();
          }
        });
      });

      document.getElementById("check-cloze-btn").addEventListener("click", () => {
        let allRight = true;
        inputs.forEach((inp, idx) => {
          const expected = lv.cloze.answers[idx];
          const ok = normalizeSqlToken(inp.value) === normalizeSqlToken(expected);
          inp.classList.toggle("correct", ok);
          inp.classList.toggle("wrong", !ok);
          if (!ok) allRight = false;
        });

        const fb = document.getElementById("cloze-feedback");
        if (allRight) {
          markLevelDone(lv.id, "✅ 填空全对！肌肉记忆 +1");
          fb.innerHTML = `
            <div class="feedback-box success">
              <strong>🎉 完美通过！Databend 校验无误！</strong>
              ${renderPreviewTable(lv.preview)}
              <div class="btn-row">
                <button class="btn btn-primary" id="next-level-btn">下一关 →</button>
                <button class="btn btn-secondary" id="to-freecode-btn">顺便挑战手敲模式</button>
              </div>
            </div>
          `;
          document.getElementById("next-level-btn").addEventListener("click", () => goNextLevel(lv.id));
          document.getElementById("to-freecode-btn").addEventListener("click", () => {
            state.mode = "code";
            renderLevel();
          });
        } else {
          fb.innerHTML = `
            <div class="feedback-box error">
              <strong>⚠️ 有标红的空位还不准确哦</strong>，再核对一下上方的词块或回“1 分钟学知识点”瞄一眼口诀！
            </div>
          `;
        }
      });

      document.getElementById("fill-cloze-btn").addEventListener("click", () => {
        inputs.forEach((inp, idx) => {
          inp.value = lv.cloze.answers[idx];
          inp.classList.remove("wrong");
          inp.classList.add("correct");
        });
      });

      document.getElementById("clear-cloze-btn").addEventListener("click", () => {
        inputs.forEach((inp) => {
          inp.value = "";
          inp.classList.remove("correct", "wrong");
        });
        document.getElementById("cloze-feedback").innerHTML = "";
        if (inputs[0]) inputs[0].focus();
      });
    }

    // 自由手敲 SQL 交互
    if (state.mode === "code" && lv.freeCode) {
      const editor = document.getElementById("sql-editor");
      document.getElementById("run-sql-btn").addEventListener("click", () => {
        const sql = editor.value;
        const errors = [];
        lv.freeCode.checks.forEach((chk) => {
          if (!chk.test(sql)) errors.push(chk.err);
        });
        const fb = document.getElementById("code-feedback");
        if (errors.length === 0) {
          markLevelDone(lv.id, "🔥 手敲 SQL 通关成功！");
          fb.innerHTML = `
            <div class="feedback-box success">
              <strong>🎉 手敲校验全部通过！可以直接带进机房用！</strong>
              ${renderPreviewTable(lv.preview)}
              <div class="btn-row">
                <button class="btn btn-primary" id="next-level-btn2">进入下一关 →</button>
              </div>
            </div>
          `;
          document.getElementById("next-level-btn2").addEventListener("click", () => goNextLevel(lv.id));
        } else {
          fb.innerHTML = `
            <div class="feedback-box error">
              <strong>🚨 Databend 排雷检测发现 ${errors.length} 个问题：</strong>
              <ul class="feedback-list">
                ${errors.map((e) => `<li>${escapeHtml(e)}</li>`).join("")}
              </ul>
            </div>
          `;
        }
      });

      document.getElementById("show-sol-btn").addEventListener("click", () => {
        editor.value = lv.freeCode.solution;
        showToast("已填入参考答案，建议再自己改写一遍加深印象！");
      });

      document.getElementById("reset-sql-btn").addEventListener("click", () => {
        editor.value = lv.freeCode.starter;
        document.getElementById("code-feedback").innerHTML = "";
      });
    }

    // 情景选择题交互
    if (state.mode === "quiz" && lv.questions) {
      document.querySelectorAll(".quiz-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (state.quizChecked[lv.id]) return;
          const qIdx = Number(btn.dataset.q);
          const oIdx = Number(btn.dataset.o);
          state.quizAnswers[`${lv.id}-${qIdx}`] = oIdx;
          renderLevel();
        });
      });

      document.getElementById("submit-quiz-btn").addEventListener("click", () => {
        const unanswered = lv.questions.some((_, idx) => state.quizAnswers[`${lv.id}-${idx}`] === undefined);
        if (unanswered) {
          showToast("请先答完本关所有题目再提交哦！");
          return;
        }
        state.quizChecked[lv.id] = true;
        renderLevel();
        let right = 0;
        lv.questions.forEach((q, idx) => {
          if (state.quizAnswers[`${lv.id}-${idx}`] === q.answer) right += 1;
        });
        const fb = document.getElementById("quiz-feedback");
        if (right === lv.questions.length) {
          markLevelDone(lv.id, "🎉 全对通关！");
          fb.innerHTML = `
            <div class="feedback-box success">
              <strong>🎉 全对通关（${right}/${lv.questions.length}）！</strong> 机房生存技能点满！
              <div class="btn-row">
                <button class="btn btn-primary" id="quiz-next-btn">进入下一关 →</button>
              </div>
            </div>
          `;
          document.getElementById("quiz-next-btn").addEventListener("click", () => goNextLevel(lv.id));
        } else {
          fb.innerHTML = `
            <div class="feedback-box error">
              <strong>答对 ${right} / ${lv.questions.length} 题</strong>，看看上面标红题目的解析，点“重做本关”拿满分通关吧！
            </div>
          `;
        }
      });

      document.getElementById("retry-quiz-btn").addEventListener("click", () => {
        lv.questions.forEach((_, idx) => delete state.quizAnswers[`${lv.id}-${idx}`]);
        delete state.quizChecked[lv.id];
        renderLevel();
      });
    }
  }

  // ==================== 工具箱视图 ====================
  function renderCheatsheet() {
    const main = document.getElementById("main-stage");
    main.innerHTML = `
      <div class="stage-header">
        <div class="level-kicker">🚑 1-228 随身工具箱</div>
        <h2>机房报错 4 步自救卡 & 4 行求助卡生成器</h2>
        <p class="stage-desc">进机房前扫一眼，出机房 10 秒填完求助卡一键复制发给我。</p>
      </div>

      <div class="card">
        <h3>🧭 机房报错 4 步自救流程</h3>
        <div class="flow-steps">
          <div class="flow-step">
            <span class="flow-num">1</span>
            <strong>看报错核心英文词</strong>
            <p style="font-size:13px;color:var(--text-muted);margin:6px 0 0;">
              • Object not found → 查表名<br/>
              • Column not found → 查列名/双引号<br/>
              • Cast/Parse error → 换 TRY_CAST<br/>
              • Memory/Timeout → 缩单月/拆表
            </p>
          </div>
          <div class="flow-step">
            <span class="flow-num">2</span>
            <strong>现场微调跑通</strong>
            <p style="font-size:13px;color:var(--text-muted);margin:6px 0 0;">
              能当场改通就直接跑，出机房顺手记到探查日志里。
            </p>
          </div>
          <div class="flow-step">
            <span class="flow-num">3</span>
            <strong>贴给机房 4B 模型</strong>
            <p style="font-size:13px;color:var(--text-muted);margin:6px 0 0;">
              双击变红节点看摘要日志，把报错 + 对应 10 行 SQL 贴给内置 Gemma4 4B 模型修。
            </p>
          </div>
          <div class="flow-step">
            <span class="flow-num">4</span>
            <strong>脑记 4 行回 1-228</strong>
            <p style="font-size:13px;color:var(--text-muted);margin:6px 0 0;">
              还搞不定别硬耗！脑记下方 4 行信息，走回 1-228 立刻发给我迭代。
            </p>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>🆘 4 行求助卡一键生成器</h3>
        <div class="form-grid">
          <div class="form-field">
            <label>1. 运行入口</label>
            <select id="help-entry">
              <option value="SQL开发">SQL开发</option>
              <option value="作业开发（节点）">作业开发（节点）</option>
              <option value="RStudio Server">RStudio Server</option>
            </select>
          </div>
          <div class="form-field">
            <label>2. 目标表与动作</label>
            <input id="help-target" placeholder="例：在 table227322 筛 2024年1月 吸入药" />
          </div>
          <div class="form-field full">
            <label>3. 报错核心英文词</label>
            <input id="help-err" placeholder="例：Unknown column 'medc_days' 或 Memory limit exceeded" />
          </div>
          <div class="form-field full">
            <label>4. 触发位置（对应脚本第几行 & 现场是否手改过）</label>
            <input id="help-loc" placeholder="例：00_一键摸底SQL 第 63 行（现场未手改）" />
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" id="copy-help-btn">📋 一键复制 4 行求助卡</button>
        </div>
      </div>
    `;

    document.getElementById("copy-help-btn").addEventListener("click", () => {
      const txt = [
        "【报错求助卡】",
        `1. 运行入口：${document.getElementById("help-entry").value}`,
        `2. 目标表与动作：${document.getElementById("help-target").value || "（待填）"}`,
        `3. 报错核心英文词：${document.getElementById("help-err").value || "（待填）"}`,
        `4. 触发位置：${document.getElementById("help-loc").value || "（待填）"}`
      ].join("\n");
      copyText(txt, "已复制 4 行求助卡！可以直接粘贴发给我");
    });
  }

  function renderDictionary() {
    const main = document.getElementById("main-stage");
    main.innerHTML = `
      <div class="stage-header">
        <div class="level-kicker">📖 1-228 随身工具箱</div>
        <h2>高频表名 & 医保官方字典速查</h2>
        <p class="stage-desc">支持按表名、代码（如 41、J44、93.90）或中文关键词秒搜。</p>
      </div>
      <div class="card">
        <input type="text" class="search-input" id="dict-search" placeholder="🔍 搜索表名、码值或关键词（例如：table227322、41、死亡、无创）..." />
        <div class="result-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>分类</th><th>表名 / 编码</th><th>含义</th><th>机房避坑备注</th></tr>
            </thead>
            <tbody id="dict-tbody"></tbody>
          </table>
        </div>
      </div>
    `;

    const tbody = document.getElementById("dict-tbody");
    const renderRows = (kw) => {
      const q = (kw || "").trim().toLowerCase();
      const rows = DICT.filter(
        (d) =>
          !q ||
          d.category.toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          d.meaning.toLowerCase().includes(q) ||
          d.note.toLowerCase().includes(q)
      );
      tbody.innerHTML = rows
        .map(
          (d) => `
        <tr>
          <td><span class="inline-code">${escapeHtml(d.category)}</span></td>
          <td><strong><code>${escapeHtml(d.code)}</code></strong></td>
          <td>${escapeHtml(d.meaning)}</td>
          <td>${escapeHtml(d.note)}</td>
        </tr>`
        )
        .join("");
    };
    renderRows("");
    document.getElementById("dict-search").addEventListener("input", (e) => renderRows(e.target.value));
  }

  function renderLogbook() {
    const today = new Date().toISOString().slice(0, 10);
    const main = document.getElementById("main-stage");
    main.innerHTML = `
      <div class="stage-header">
        <div class="level-kicker">📝 1-228 随身工具箱</div>
        <h2>单次探查日志一键生成器</h2>
        <p class="stage-desc">每次出机房花 2 分钟填完（严禁填任何患者隐私信息），一键复制 Markdown 直接发给我迭代代码。</p>
      </div>
      <div class="card">
        <div class="form-grid">
          <div class="form-field">
            <label>探查日期</label>
            <input id="log-date" value="${today}" />
          </div>
          <div class="form-field">
            <label>本次进机房唯一目标</label>
            <input id="log-goal" placeholder="例：核对32张表清单并跑完 00_一键摸底SQL" />
          </div>
          <div class="form-field full">
            <label>table263682（医保诊断表）核对结果</label>
            <input id="log-t1" placeholder="例：2022–2024，去重前 __ 万，去重后 __ 万，COPD __ 行" />
          </div>
          <div class="form-field full">
            <label>table227333（医保就诊主表）核对结果</label>
            <input id="log-t2" placeholder="例：2024年 med_type Top 3：11 / 21 / 41" />
          </div>
          <div class="form-field full">
            <label>table227322（医保费用明细）核对结果</label>
            <input id="log-t3" placeholder="例：2024-01 吸入药 __ 行，prd_days 填充率 __%" />
          </div>
          <div class="form-field full">
            <label>case_base_info / case_operate_record（病案）核对结果</label>
            <input id="log-t4" placeholder="例：2020–2024，93.90 无创 __ 次，96.7 有创 __ 次" />
          </div>
          <div class="form-field full">
            <label>其他已开通医院表（有无 exam_* / lis_* / outp_* / inp_*）</label>
            <input id="log-t5" placeholder="例：已开通 exam_report_info，暂未见 lis_*" />
          </div>
          <div class="form-field full">
            <label>遇到的报错或疑问</label>
            <textarea id="log-err" rows="2" placeholder="无报错可留空，有报错按 4 行求助卡填写"></textarea>
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" id="copy-log-btn">📋 一键复制 Markdown 探查日志</button>
        </div>
      </div>
    `;

    document.getElementById("copy-log-btn").addEventListener("click", () => {
      const md = [
        `### 探查记录（日期：${document.getElementById("log-date").value}）`,
        `- **本次进机房唯一目标**：${document.getElementById("log-goal").value || "（待填）"}`,
        `- **核对结果摘要**：`,
        `  - \`table263682\`：${document.getElementById("log-t1").value || "未探查"}`,
        `  - \`table227333\`：${document.getElementById("log-t2").value || "未探查"}`,
        `  - \`table227322\`：${document.getElementById("log-t3").value || "未探查"}`,
        `  - \`case_base_info / case_operate_record\`：${document.getElementById("log-t4").value || "未探查"}`,
        `  - 其他医院表：${document.getElementById("log-t5").value || "未探查"}`,
        `- **报错/疑问**：${document.getElementById("log-err").value || "无"}`
      ].join("\n");
      copyText(md, "已复制 Markdown 探查日志！");
    });
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(okMsg),
        () => fallbackCopy(text, okMsg)
      );
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast(okMsg);
  }

  function closeMobileMenu() {
    document.getElementById("sidebar").classList.remove("open");
  }

  function render() {
    updateSidebar();
    if (state.view === "level") renderLevel();
    else if (state.view === "cheatsheet") renderCheatsheet();
    else if (state.view === "dictionary") renderDictionary();
    else if (state.view === "logbook") renderLogbook();
  }

  // 全局绑定
  document.addEventListener("DOMContentLoaded", () => {
    loadProgress();

    document.querySelectorAll(".tool-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = btn.dataset.view;
        closeMobileMenu();
        render();
      });
    });

    document.getElementById("theme-toggle").addEventListener("click", () => {
      const dark = document.body.classList.toggle("dark");
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
      document.getElementById("theme-toggle").textContent = dark ? "☀️ 切换日间模式" : "🌙 切换夜间模式";
    });

    if (document.body.classList.contains("dark")) {
      document.getElementById("theme-toggle").textContent = "☀️ 切换日间模式";
    }

    document.getElementById("reset-progress-btn").addEventListener("click", () => {
      if (confirm("确定要清空当前闯关进度重新开始吗？")) {
        state.completed = {};
        state.quizAnswers = {};
        state.quizChecked = {};
        saveProgress();
        render();
        showToast("进度已重置，轻装上阵！");
      }
    });

    document.getElementById("menu-toggle").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
    });

    render();
  });
})();
