(function () {
  const STORAGE_KEY = "fj_sql_dojo_progress_v1";
  const THEME_KEY = "fj_sql_dojo_theme_v1";
  const ERRLOG_KEY = "fj_sql_dojo_errlog_v3";

  const LEVELS = window.DOJO_LEVELS || [];
  const DICT = window.DOJO_DICTIONARY || [];
  const BLOCKS = window.DOJO_BLOCKS || [];
  const ERR_TYPES = window.DOJO_ERROR_TYPES || [];

  let state = {
    view: "level", // 'level' | 'workflow' | 'cheatsheet' | 'dictionary' | 'logbook'
    currentLevelId: LEVELS[0]?.id || "L0",
    mode: "learn", // 'learn' | 'cloze' | 'code' | 'quiz'
    completed: {},
    quizAnswers: {},
    quizChecked: {},
    selectedErrTypeId: ERR_TYPES[0]?.id || "object_not_found",
    errLogs: []
  };

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (saved && typeof saved === "object" && saved.completed) {
        state.completed = saved.completed;
      }
      const savedLogs = JSON.parse(localStorage.getItem(ERRLOG_KEY) || "[]");
      if (Array.isArray(savedLogs)) state.errLogs = savedLogs;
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

  function saveErrLogs() {
    try {
      localStorage.setItem(ERRLOG_KEY, JSON.stringify(state.errLogs));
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
    if (state.mode === "learn") bodyHtml = renderLearnTab(lv);
    else if (state.mode === "quiz") bodyHtml = renderQuizTab(lv);
    else if (state.mode === "cloze") bodyHtml = renderClozeTab(lv);
    else if (state.mode === "code") bodyHtml = renderFreeCodeTab(lv);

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
        ${l.plainSummary ? `<div class="plain-box"><strong>🗣️ 用一句话把整段串起来：</strong>${escapeHtml(l.plainSummary)}</div>` : ""}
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
    return String(s || "").trim().replace(/\s+/g, " ").toLowerCase();
  }

  function bindLevelEvents(lv) {
    const startBtn = document.getElementById("start-practice-btn");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        state.mode = startBtn.dataset.next;
        renderLevel();
      });
    }

    if (state.mode === "cloze" && lv.cloze) {
      const inputs = Array.from(document.querySelectorAll(".cloze-input"));
      let activeInput = inputs[0] || null;
      inputs.forEach((inp) => inp.addEventListener("focus", () => { activeInput = inp; }));

      document.querySelectorAll(".word-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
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

  // ==================== 新增：上机全流程 & 拆块指南 ====================
  function renderWorkflow() {
    const main = document.getElementById("main-stage");
    main.innerHTML = `
      <div class="stage-header">
        <div class="level-kicker">🗺️ 1-228 → 1-229 全流程保姆级 SOP</div>
        <h2>上机全流程指南：从传代码、拆块跑到回办公室记报错</h2>
        <p class="stage-desc">完全照着下面 4 个阶段点就行，再也不用怕进了机房不知道点哪里、怎么拆脚本、报错怎么记！</p>
      </div>

      <div class="card">
        <h3>🚀 四阶段操作总览</h3>
        <div class="stage-timeline">
          <div class="stage-step">
            <h4>阶段 1：进机房前（1-228 办公室，2 分钟）</h4>
            <ul>
              <li><strong>传代码进云桌面</strong>：把本地 v3 脚本（<code class="inline-code">00</code>、<code class="inline-code">01</code>、<code class="inline-code">02</code>、<code class="inline-code">03</code>、<code class="inline-code">04_R</code>）发给管理员，经 <strong>腾讯通 RTX</strong> 导入你的账号（<code class="inline-code">fjcdc00x</code>）。</li>
              <li><strong>清空随身物品</strong>：手机、电脑、纸、笔、U 盘全部留在 1-228（机房 2 个摄像头实时抓拍报警）。</li>
              <li><strong>红线铭记</strong>：绝不查特定医院名、特定姓名、特定身份证号。</li>
            </ul>
          </div>

          <div class="stage-step">
            <h4>阶段 2：开机与登录（1-229 机房，1 分钟）</h4>
            <ul>
              <li>扫脸进门并随手关门 → 登录云桌面 <code class="inline-code">fjcdc00x</code> → 打开 <strong>腾讯通 RTX</strong> 保存刚传进来的脚本。</li>
              <li>打开 <strong>Chrome 浏览器</strong> → 点“数据湖”快捷方式登录平台 → 进入 <strong>福建省疾控中心项目组001</strong>。</li>
              <li>记住共用库名 <code class="inline-code">kfly_fjcdc</code>，你建的所有新表统一叫 <code class="inline-code">kfly_fjcdc.thu_resp_*</code>（绝不和同组撞表）。</li>
            </ul>
          </div>

          <div class="stage-step">
            <h4>阶段 3：每个脚本怎么拆开跑？（记住下面代码块编号！）</h4>
            <ul>
              <li><strong><code class="inline-code">00_一键摸底SQL</code>（在 数据开发 → SQL 开发）</strong>：不要全选一次跑！按 <code class="inline-code">00-M1</code> 到 <code class="inline-code">00-M5</code> <strong>逐段选中运行</strong>，只看屏幕打印的统计数。</li>
              <li><strong><code class="inline-code">02_extract</code>（在 作业开发 → 通用混合编排作业）</strong>：算法搜 <code class="inline-code">databend</code>，拖 4 个矩形框用箭头依次连线：<code class="inline-code">02-N1</code> → <code class="inline-code">02-N2</code> → <code class="inline-code">02-N3</code> → <code class="inline-code">02-N4</code>。</li>
              <li><strong><code class="inline-code">03_extract</code>（作业开发）</strong>：第一天只拖第一梯队 <code class="inline-code">03-A1</code> → <code class="inline-code">03-A2</code>（已确认开通的病案表）；确认医院表开通后再连 <code class="inline-code">03-B1~B4</code>。</li>
              <li><strong>★ 跑完必做：增量抓取挂表</strong>：作业跑绿后，点右上角 SQL 小框或进 <strong>数据管理 → 选 kfly_fjcdc → 增量抓取</strong>，勾选 <code class="inline-code">thu_resp_*</code> 新表挂出。</li>
              <li><strong><code class="inline-code">04_R</code>（云桌面 RStudio Server）</strong>：先填好 <code class="inline-code">jdbc_url</code> 内网 IP:端口 → 运行第 1 行 <code class="inline-code">-Xmx8g</code> + 连接段（弹窗输密码）→ 跑完去右下角 <strong>Files → r_results_thu</strong> 看结果！</li>
            </ul>
          </div>

          <div class="stage-step">
            <h4>阶段 4：报错后怎么办？什么时候立刻回 1-228 办公室？（免审核导 log！）</h4>
            <div class="decision-grid">
              <div class="compare-box good">
                <div class="compare-title">✅ 情况 A：现场 1 分钟能搞定</div>
                <ul style="margin:0;padding-left:18px;font-size:13.5px;">
                  <li>漏分号、中文括号、复制少了一行 → 当场补上。</li>
                  <li><code class="inline-code">Unknown column</code> → 去【数据管理】点开表看一眼真实列名改掉。</li>
                  <li>简单语法报错 → 双击变红节点看摘要，贴给机房 <strong>4B 模型（Gemma4）</strong>修。</li>
                </ul>
              </div>
              <div class="compare-box bad">
                <div class="compare-title">🏃 情况 B：别死磕！立刻走回 1-228 速记</div>
                <ul style="margin:0;padding-left:18px;font-size:13.5px;">
                  <li>4B 模型思考超过 2 分钟仍没修好；</li>
                  <li>出现 <strong>Memory limit / Timeout / Java heap space</strong>；</li>
                  <li>同一代码块连续报错 2 次，或结果 0 行/异常；</li>
                  <li><strong>不用走审核导 log！</strong>脑记【编号 + 报错英文词】回 1-228 填速记卡粘给我！</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>📋 全部脚本拆块编号速查表（回办公室报编号，我秒定位行号）</h3>
        <div class="result-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>代码块编号</th><th>所属脚本</th><th>平台运行入口</th><th>这一块干什么 / 产出表</th></tr>
            </thead>
            <tbody>
              ${BLOCKS.map(
                (b) => `
                <tr>
                  <td><strong><code>${escapeHtml(b.id)}</code></strong></td>
                  <td>${escapeHtml(b.file)}</td>
                  <td><span class="inline-code">${escapeHtml(b.entry)}</span></td>
                  <td>${escapeHtml(b.desc)}</td>
                </tr>`
              ).join("")}
            </tbody>
          </table>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" id="goto-cheatsheet-btn">🚑 直达【报错速查 & 办公室速记卡】 →</button>
        </div>
      </div>
    `;

    document.getElementById("goto-cheatsheet-btn").addEventListener("click", () => {
      state.view = "cheatsheet";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ==================== 升级：报错速查 + 办公室免导 log 代码块报错速记本 ====================
  function renderCheatsheet() {
    const main = document.getElementById("main-stage");
    const curErr = ERR_TYPES.find((e) => e.id === state.selectedErrTypeId) || ERR_TYPES[0];

    const logsHtml =
      state.errLogs.length === 0
        ? `<div style="font-size:13.5px;color:var(--text-muted);padding:10px 0;">当前清单为空。从机房回 1-228 后，选好代码块编号和报错类型点“加入清单”，可连续记多条再一键复制发给我！</div>`
        : state.errLogs
            .map(
              (item, idx) => `
          <div class="err-log-item">
            <div>
              <strong><code>${escapeHtml(item.blockId)}</code></strong>
              <span class="inline-code">${escapeHtml(item.entry)}</span>
              <span class="inline-code">${escapeHtml(item.errType)}</span>
              <div style="margin-top:4px;">报错/现象：${escapeHtml(item.detail)}（现场改动：${escapeHtml(item.edited)}）</div>
            </div>
            <button type="button" class="err-log-del" data-del="${idx}" title="删除这条">✕ 删除</button>
          </div>`
            )
            .join("");

    main.innerHTML = `
      <div class="stage-header">
        <div class="level-kicker">🚑 1-228 办公室免导 log 速记神器</div>
        <h2>机房报错速查 & 代码块报错速记卡</h2>
        <p class="stage-desc">出机房花 30 秒点选【哪个代码块】+【什么报错】，立即看原因速查，并一键导出结构化表格粘给我秒解！</p>
      </div>

      <div class="card">
        <h3>⚡ 第 1 步：点选报错类型（秒看原因与处理建议）</h3>
        <div class="err-chip-group" id="err-chip-group">
          ${ERR_TYPES.map(
            (e) =>
              `<button type="button" class="err-chip ${e.id === curErr.id ? "active" : ""}" data-errid="${e.id}">${escapeHtml(e.label)}</button>`
          ).join("")}
        </div>
        <div class="instant-hint">
          <div><strong>🔍 大白话原因：</strong>${escapeHtml(curErr.cause)}</div>
          <div style="margin-top:6px;"><strong>🛠️ 怎么处理：</strong>${escapeHtml(curErr.action)}</div>
        </div>

        <h3 style="margin-top:18px;">📝 第 2 步：记录这次出错的代码块（支持连续记多条）</h3>
        <div class="form-grid">
          <div class="form-field full">
            <label>出错的代码块编号（自动对应脚本和入口）</label>
            <select id="err-block-select">
              ${BLOCKS.map((b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.id)} ｜ ${escapeHtml(b.entry)} ｜ ${escapeHtml(b.desc)}</option>`).join("")}
            </select>
          </div>
          <div class="form-field full">
            <label>脑记核心英文词 / 异常现象（越具体越好，严禁写患者隐私）</label>
            <input id="err-detail-input" placeholder="例：Unknown column 'medc_days' 或 跑了3分钟报 Memory limit exceeded" />
          </div>
          <div class="form-field full">
            <label>在机房现场是否手改过这一块代码？</label>
            <input id="err-edited-input" value="否（原版v3直接跑）" />
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-primary" id="add-errlog-btn">➕ 加入本次报错速记清单</button>
        </div>
      </div>

      <div class="card">
        <h3>📋 本次办公室报错速记清单（共 ${state.errLogs.length} 条）</h3>
        <div class="err-log-list">${logsHtml}</div>
        <div class="btn-row">
          <button class="btn btn-primary" id="copy-errlogs-btn">📋 一键复制整张报错表（直接粘给 AI）</button>
          <button class="btn btn-secondary" id="clear-errlogs-btn">🗑️ 清空清单</button>
        </div>
      </div>
    `;

    document.querySelectorAll(".err-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.selectedErrTypeId = chip.dataset.errid;
        renderCheatsheet();
      });
    });

    document.getElementById("add-errlog-btn").addEventListener("click", () => {
      const blockId = document.getElementById("err-block-select").value;
      const blk = BLOCKS.find((b) => b.id === blockId) || { id: blockId, entry: "未知" };
      const detail = document.getElementById("err-detail-input").value.trim() || curErr.label;
      const edited = document.getElementById("err-edited-input").value.trim() || "否";
      state.errLogs.push({
        blockId: blk.id,
        entry: blk.entry,
        errType: curErr.label,
        detail,
        edited
      });
      saveErrLogs();
      showToast(`已记录 ${blk.id} 的报错！可继续记下一条或一键复制发我`);
      renderCheatsheet();
    });

    document.querySelectorAll(".err-log-del").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.errLogs.splice(Number(btn.dataset.del), 1);
        saveErrLogs();
        renderCheatsheet();
      });
    });

    document.getElementById("copy-errlogs-btn").addEventListener("click", () => {
      if (state.errLogs.length === 0) {
        showToast("清单还是空的，请先选一个代码块点“加入清单”！");
        return;
      }
      const today = new Date().toISOString().slice(0, 10);
      const lines = [
        `### 【机房报错速记反馈】（日期：${today}）`,
        "| 代码块编号 | 运行入口 | 报错类型 | 报错核心英文词 / 异常现象 | 现场是否改过代码 |",
        "| :--- | :--- | :--- | :--- | :--- |"
      ];
      state.errLogs.forEach((it) => {
        lines.push(`| ${it.blockId} | ${it.entry} | ${it.errType} | ${it.detail} | ${it.edited} |`);
      });
      copyText(lines.join("\n"), "已复制整张 Markdown 报错表！直接粘贴发给我即可秒解");
    });

    document.getElementById("clear-errlogs-btn").addEventListener("click", () => {
      if (state.errLogs.length === 0) return;
      if (confirm("确定清空当前报错速记清单吗？")) {
        state.errLogs = [];
        saveErrLogs();
        renderCheatsheet();
      }
    });
  }

  function renderDictionary() {
    const main = document.getElementById("main-stage");
    main.innerHTML = `
      <div class="stage-header">
        <div class="level-kicker">📖 1-228 随身工具箱</div>
        <h2>高频表名、kfly_fjcdc 规范 & 医保官方字典速查</h2>
        <p class="stage-desc">支持按表名、代码（如 kfly_fjcdc、41、J44、93.90、Xmx8g）或中文关键词秒搜。</p>
      </div>
      <div class="card">
        <input type="text" class="search-input" id="dict-search" placeholder="🔍 搜索表名、码值或关键词（例如：kfly_fjcdc、b01_swxx、41、死亡、Xmx8g）..." />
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
            <input id="log-goal" placeholder="例：跑完 00-M1~M5，确认医院表开通情况" />
          </div>
          <div class="form-field full">
            <label>00-M1 已开通表 & default_update_time 情况</label>
            <input id="log-m1" placeholder="例：已开通 exam_report_master，暂未见 lis_*；含 default_update_time" />
          </div>
          <div class="form-field full">
            <label>00-M2 table263682（医保诊断表）核对结果</label>
            <input id="log-t1" placeholder="例：2020–2024，去重前 __ 万，去重后 __ 万，COPD __ 行" />
          </div>
          <div class="form-field full">
            <label>00-M3 table227333（医保就诊主表）核对结果</label>
            <input id="log-t2" placeholder="例：2024年 med_type Top 3：11 / 21 / 41" />
          </div>
          <div class="form-field full">
            <label>00-M4 table227322（医保费用明细）核对结果</label>
            <input id="log-t3" placeholder="例：2024-01 吸入药 __ 行，prd_days 填充率 __%" />
          </div>
          <div class="form-field full">
            <label>00-M5 case_base_info / case_operate_record（病案）核对结果</label>
            <input id="log-t4" placeholder="例：2020–2024，93.90 无创 __ 次，96.7 有创 __ 次" />
          </div>
          <div class="form-field full">
            <label>遇到的报错或疑问（可留空，或在【报错速记卡】里单独复制表格）</label>
            <textarea id="log-err" rows="2" placeholder="例：02-N4 报 Memory limit exceeded"></textarea>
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
        `  - \`00-M1\` 已开通表情况：${document.getElementById("log-m1").value || "未探查"}`,
        `  - \`00-M2\` \`table263682\`：${document.getElementById("log-t1").value || "未探查"}`,
        `  - \`00-M3\` \`table227333\`：${document.getElementById("log-t2").value || "未探查"}`,
        `  - \`00-M4\` \`table227322\`：${document.getElementById("log-t3").value || "未探查"}`,
        `  - \`00-M5\` \`case_base_info / case_operate_record\`：${document.getElementById("log-t4").value || "未探查"}`,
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
    else if (state.view === "workflow") renderWorkflow();
    else if (state.view === "cheatsheet") renderCheatsheet();
    else if (state.view === "dictionary") renderDictionary();
    else if (state.view === "logbook") renderLogbook();
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadProgress();

    document.querySelectorAll(".tool-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = btn.dataset.view;
        closeMobileMenu();
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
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
