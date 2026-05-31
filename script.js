const SUPABASE_CONFIG = {
  url: "https://albuhztimvlembjtfxhq.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFsYnVoenRpbXZsZW1ianRmeGhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxODk3MDIsImV4cCI6MjA5NTc2NTcwMn0.-kfc4icJnV5QdfOKWAn12QvF01i5KXFYMv2ceoS6FTM",
  table: "contacts"
};

const speedMap = {
  1: 1300,
  2: 950,
  3: 680,
  4: 440,
  5: 260
};

const graphLayout = {
  A: [16, 48],
  B: [36, 24],
  C: [38, 72],
  D: [61, 24],
  E: [63, 72],
  F: [84, 48]
};

const graphEdges = [
  ["A", "B"],
  ["A", "C"],
  ["B", "D"],
  ["C", "E"],
  ["D", "F"],
  ["E", "F"]
];

const lessons = {
  bubble: {
    label: "排序 Sorting",
    title: "Bubble Sort 視覺化",
    badge: "O(n²)",
    time: "O(n²)",
    space: "O(1)",
    concept:
      "Bubble Sort 會反覆比較相鄰元素，順序不對就交換。每一輪結束後，最大的值會像氣泡一樣浮到右側，因此右側區域會逐步變成已排序。",
    pseudo: [
      "for end from n - 1 down to 1",
      "  for i from 0 to end - 1",
      "    if array[i] > array[i + 1]",
      "      swap(array[i], array[i + 1])",
      "return array"
    ],
    steps: createBubbleSteps([42, 18, 67, 29, 9, 54, 31])
  },
  stack: {
    label: "資料結構 Stack",
    title: "Stack 後進先出",
    badge: "Push/Pop",
    time: "O(1)",
    space: "O(n)",
    concept:
      "Stack 的核心規則是 LIFO：最後放進去的資料會最先被取出。函式呼叫、瀏覽器上一頁、復原操作都常用這個模型思考。",
    pseudo: [
      "push(value):",
      "  top = top + 1",
      "  stack[top] = value",
      "pop():",
      "  value = stack[top]",
      "  top = top - 1",
      "  return value"
    ],
    steps: createStackSteps()
  },
  queue: {
    label: "資料結構 Queue",
    title: "Queue 先進先出",
    badge: "Enqueue/Dequeue",
    time: "O(1)",
    space: "O(n)",
    concept:
      "Queue 的核心規則是 FIFO：先進來的資料會先被處理。客服排隊、列印任務、訊息佇列都可以用 Queue 描述。",
    pseudo: [
      "enqueue(value):",
      "  add value to rear",
      "dequeue():",
      "  value = front item",
      "  remove front item",
      "  return value"
    ],
    steps: createQueueSteps()
  },
  binary: {
    label: "搜尋 Binary Search",
    title: "Binary Search 範圍縮小",
    badge: "O(log n)",
    time: "O(log n)",
    space: "O(1)",
    concept:
      "二分搜尋只能用在已排序資料。每次檢查中間值，若目標更大就丟掉左半邊，若目標更小就丟掉右半邊。",
    pseudo: [
      "low = 0, high = n - 1",
      "while low <= high",
      "  mid = floor((low + high) / 2)",
      "  if array[mid] == target return mid",
      "  if array[mid] < target low = mid + 1",
      "  else high = mid - 1"
    ],
    steps: createBinarySteps([5, 11, 19, 23, 37, 41, 52, 68, 79], 52)
  },
  bfs: {
    label: "圖形 Graph",
    title: "BFS 廣度優先搜尋",
    badge: "O(V + E)",
    time: "O(V + E)",
    space: "O(V)",
    concept:
      "BFS 會從起點開始一層一層往外拜訪。它使用 Queue 保存下一批節點，因此很適合找無權重圖中的最短層級距離。",
    pseudo: [
      "queue = [start]",
      "mark start as visited",
      "while queue is not empty",
      "  node = queue.dequeue()",
      "  for neighbor in graph[node]",
      "    if neighbor is not visited",
      "      mark and enqueue neighbor"
    ],
    steps: createBfsSteps()
  }
};

const state = {
  topic: "bubble",
  step: 0,
  playing: false,
  timer: null
};

const elements = {};

document.addEventListener("DOMContentLoaded", () => {
  cacheElements();
  bindEvents();
  renderLesson();
  setupLeadForm();

  if (window.lucide) {
    window.lucide.createIcons();
  }
});

function cacheElements() {
  elements.tabs = Array.from(document.querySelectorAll(".lesson-tab"));
  elements.visualization = document.querySelector("#visualization");
  elements.topicLabel = document.querySelector("#topic-label");
  elements.topicTitle = document.querySelector("#topic-title");
  elements.complexityBadge = document.querySelector("#complexity-badge");
  elements.stepCounter = document.querySelector("#step-counter");
  elements.stepMessage = document.querySelector("#step-message");
  elements.progressFill = document.querySelector("#progress-fill");
  elements.playBtn = document.querySelector("#play-btn");
  elements.resetBtn = document.querySelector("#reset-btn");
  elements.stepBtn = document.querySelector("#step-btn");
  elements.speedRange = document.querySelector("#speed-range");
  elements.conceptText = document.querySelector("#concept-text");
  elements.timeComplexity = document.querySelector("#time-complexity");
  elements.spaceComplexity = document.querySelector("#space-complexity");
  elements.pseudoCode = document.querySelector("#pseudo-code");
}

function bindEvents() {
  elements.tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      selectTopic(tab.dataset.topic);
    });
  });

  elements.playBtn.addEventListener("click", togglePlay);
  elements.resetBtn.addEventListener("click", resetLesson);
  elements.stepBtn.addEventListener("click", () => {
    stopPlayback();
    nextStep();
  });

  elements.speedRange.addEventListener("input", () => {
    if (state.playing) {
      startPlayback();
    }
  });
}

function selectTopic(topic) {
  if (!lessons[topic]) return;
  stopPlayback();
  state.topic = topic;
  state.step = 0;
  elements.tabs.forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.topic === topic);
  });
  renderLesson();
}

function resetLesson() {
  stopPlayback();
  state.step = 0;
  renderLesson();
}

function togglePlay() {
  if (state.playing) {
    stopPlayback();
    return;
  }
  startPlayback();
}

function startPlayback() {
  stopPlayback(false);
  state.playing = true;
  updatePlayButton();
  const interval = speedMap[elements.speedRange.value] || speedMap[3];
  state.timer = window.setInterval(() => {
    const didAdvance = nextStep();
    if (!didAdvance) {
      stopPlayback();
    }
  }, interval);
}

function stopPlayback(renderButton = true) {
  if (state.timer) {
    window.clearInterval(state.timer);
  }
  state.timer = null;
  state.playing = false;
  if (renderButton) {
    updatePlayButton();
  }
}

function updatePlayButton() {
  const icon = state.playing ? "pause" : "play";
  const label = state.playing ? "暫停" : "播放";
  elements.playBtn.innerHTML = `<i data-lucide="${icon}"></i><span>${label}</span>`;
  elements.playBtn.setAttribute("aria-label", `${label}動畫`);
  elements.playBtn.setAttribute("title", label);
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function nextStep() {
  const steps = lessons[state.topic].steps;
  if (state.step >= steps.length - 1) {
    return false;
  }
  state.step += 1;
  renderLesson();
  return true;
}

function renderLesson() {
  const lesson = lessons[state.topic];
  const steps = lesson.steps;
  const current = steps[state.step];
  const progress = steps.length <= 1 ? 100 : (state.step / (steps.length - 1)) * 100;

  elements.topicLabel.textContent = lesson.label;
  elements.topicTitle.textContent = lesson.title;
  elements.complexityBadge.textContent = lesson.badge;
  elements.conceptText.textContent = lesson.concept;
  elements.timeComplexity.textContent = lesson.time;
  elements.spaceComplexity.textContent = lesson.space;
  elements.stepCounter.textContent = `Step ${state.step + 1} / ${steps.length}`;
  elements.stepMessage.textContent = current.message;
  elements.progressFill.style.width = `${progress}%`;
  renderPseudo(lesson.pseudo, current.line);

  const renderers = {
    bubble: renderBars,
    stack: renderStack,
    queue: renderQueue,
    binary: renderBinary,
    bfs: renderGraph
  };

  renderers[state.topic](current);
}

function renderPseudo(lines, activeLine = 0) {
  elements.pseudoCode.innerHTML = lines
    .map((line, index) => {
      const activeClass = index === activeLine ? " is-active" : "";
      return `<span class="pseudo-line${activeClass}">${escapeHtml(line)}</span>`;
    })
    .join("");
}

function renderBars(step) {
  const max = Math.max(...step.values);
  elements.visualization.innerHTML = `
    <div class="bars" aria-label="排序資料列">
      ${step.values
        .map((value, index) => {
          const classes = ["bar"];
          if (step.active?.includes(index)) classes.push("is-active");
          if (step.swap?.includes(index)) classes.push("is-swap");
          if (step.sortedFrom !== undefined && index >= step.sortedFrom) classes.push("is-sorted");
          const height = 48 + Math.round((value / max) * 190);
          return `<span class="${classes.join(" ")}" style="--bar-height: ${height}px" data-value="${value}"></span>`;
        })
        .join("")}
    </div>
  `;
}

function renderStack(step) {
  elements.visualization.innerHTML = `
    <div class="structure-stage">
      <div class="stack-frame" aria-label="堆疊狀態">
        ${step.items
          .map((item, index) => {
            const isActive = index === step.activeIndex ? " is-active" : "";
            return `<span class="item-pill${isActive}">${escapeHtml(item)}</span>`;
          })
          .join("")}
      </div>
      <div class="operation-sign">
        <strong>${escapeHtml(step.operation)}</strong>
        <span>${escapeHtml(step.detail)}</span>
      </div>
    </div>
  `;
}

function renderQueue(step) {
  elements.visualization.innerHTML = `
    <div class="structure-stage">
      <div class="queue-frame" aria-label="佇列狀態">
        ${step.items
          .map((item, index) => {
            const isActive = index === step.activeIndex ? " is-active" : "";
            return `<span class="item-pill${isActive}">${escapeHtml(item)}</span>`;
          })
          .join("")}
      </div>
      <div class="operation-sign">
        <strong>${escapeHtml(step.operation)}</strong>
        <span>${escapeHtml(step.detail)}</span>
      </div>
    </div>
  `;
}

function renderBinary(step) {
  elements.visualization.innerHTML = `
    <div class="binary-row" aria-label="二分搜尋陣列">
      ${step.values
        .map((value, index) => {
          const classes = ["binary-cell"];
          if (index < step.low || index > step.high) classes.push("is-eliminated");
          if (index >= step.low && index <= step.high) classes.push("is-range");
          if (index === step.mid) classes.push(step.found ? "is-found" : "is-mid");
          return `
            <span class="${classes.join(" ")}">
              <strong>${value}</strong>
              <small>idx ${index}</small>
            </span>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderGraph(step) {
  elements.visualization.innerHTML = `
    <div class="graph-stage" aria-label="BFS 圖形狀態">
      <svg class="graph-edges" viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="none">
        ${graphEdges
          .map(([from, to]) => {
            const [x1, y1] = graphLayout[from];
            const [x2, y2] = graphLayout[to];
            return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"></line>`;
          })
          .join("")}
      </svg>
      ${Object.entries(graphLayout)
        .map(([node, position]) => {
          const classes = ["graph-node"];
          if (step.visited.includes(node)) classes.push("is-visited");
          if (step.queue.includes(node)) classes.push("is-queued");
          if (step.current === node) classes.push("is-current");
          return `<span class="${classes.join(" ")}" style="left:${position[0]}%; top:${position[1]}%">${node}</span>`;
        })
        .join("")}
      <div class="queue-badges">
        <span>Queue</span>
        ${step.queue.map((node) => `<span>${node}</span>`).join("")}
      </div>
    </div>
  `;
}

function createBubbleSteps(initialValues) {
  const values = [...initialValues];
  const steps = [
    {
      values: [...values],
      active: [],
      line: 0,
      message: "從左到右掃描資料，準備比較相鄰的兩個數字。"
    }
  ];

  for (let end = values.length - 1; end > 0; end -= 1) {
    for (let index = 0; index < end; index += 1) {
      steps.push({
        values: [...values],
        active: [index, index + 1],
        sortedFrom: end + 1,
        line: 2,
        message: `比較 ${values[index]} 與 ${values[index + 1]}。`
      });

      if (values[index] > values[index + 1]) {
        [values[index], values[index + 1]] = [values[index + 1], values[index]];
        steps.push({
          values: [...values],
          swap: [index, index + 1],
          sortedFrom: end + 1,
          line: 3,
          message: "左邊較大，交換位置，讓較大的值往右移動。"
        });
      }
    }

    steps.push({
      values: [...values],
      sortedFrom: end,
      line: 0,
      message: `第 ${values.length - end} 輪完成，右側已排序區域增加一格。`
    });
  }

  steps.push({
    values: [...values],
    sortedFrom: 0,
    line: 4,
    message: "全部元素都在正確位置，排序完成。"
  });

  return steps;
}

function createStackSteps() {
  const operations = [
    ["push", "HTML"],
    ["push", "CSS"],
    ["push", "JS"],
    ["pop"],
    ["push", "API"],
    ["pop"]
  ];
  const items = [];
  const steps = [
    {
      items: [],
      activeIndex: -1,
      operation: "Empty Stack",
      detail: "top 指向空位置。",
      line: 0,
      message: "Stack 從空狀態開始。"
    }
  ];

  operations.forEach(([type, value]) => {
    if (type === "push") {
      items.push(value);
      steps.push({
        items: [...items],
        activeIndex: items.length - 1,
        operation: `push(${value})`,
        detail: `${value} 進入頂端，top 往上移。`,
        line: 1,
        message: `新增 ${value}，它成為目前最上方的元素。`
      });
    } else {
      const removed = items.pop();
      steps.push({
        items: [...items],
        activeIndex: items.length - 1,
        operation: `pop() -> ${removed}`,
        detail: `${removed} 從頂端離開，top 往下移。`,
        line: 5,
        message: `取出最後放入的 ${removed}，這就是後進先出。`
      });
    }
  });

  return steps;
}

function createQueueSteps() {
  const operations = [
    ["enqueue", "A"],
    ["enqueue", "B"],
    ["enqueue", "C"],
    ["dequeue"],
    ["enqueue", "D"],
    ["dequeue"]
  ];
  const items = [];
  const steps = [
    {
      items: [],
      activeIndex: -1,
      operation: "Empty Queue",
      detail: "front 與 rear 都尚未指向資料。",
      line: 0,
      message: "Queue 從空狀態開始。"
    }
  ];

  operations.forEach(([type, value]) => {
    if (type === "enqueue") {
      items.push(value);
      steps.push({
        items: [...items],
        activeIndex: items.length - 1,
        operation: `enqueue(${value})`,
        detail: `${value} 從 rear 端加入。`,
        line: 1,
        message: `${value} 排到佇列最後面，等待前面的資料先被處理。`
      });
    } else {
      const removed = items.shift();
      steps.push({
        items: [...items],
        activeIndex: 0,
        operation: `dequeue() -> ${removed}`,
        detail: `${removed} 從 front 端離開。`,
        line: 3,
        message: `最早加入的 ${removed} 先被取出，這就是先進先出。`
      });
    }
  });

  return steps;
}

function createBinarySteps(values, target) {
  const steps = [];
  let low = 0;
  let high = values.length - 1;

  steps.push({
    values,
    low,
    high,
    mid: -1,
    found: false,
    line: 0,
    message: `目標值是 ${target}，搜尋範圍從 index ${low} 到 ${high}。`
  });

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    steps.push({
      values,
      low,
      high,
      mid,
      found: values[mid] === target,
      line: 2,
      message: `檢查中間位置 index ${mid}，值是 ${values[mid]}。`
    });

    if (values[mid] === target) {
      steps.push({
        values,
        low,
        high,
        mid,
        found: true,
        line: 3,
        message: `找到 ${target}，位置是 index ${mid}。`
      });
      break;
    }

    if (values[mid] < target) {
      low = mid + 1;
      steps.push({
        values,
        low,
        high,
        mid,
        found: false,
        line: 4,
        message: `${values[mid]} 比 ${target} 小，左半邊可以排除。`
      });
    } else {
      high = mid - 1;
      steps.push({
        values,
        low,
        high,
        mid,
        found: false,
        line: 5,
        message: `${values[mid]} 比 ${target} 大，右半邊可以排除。`
      });
    }
  }

  return steps;
}

function createBfsSteps() {
  const graph = {
    A: ["B", "C"],
    B: ["D"],
    C: ["E"],
    D: ["F"],
    E: ["F"],
    F: []
  };
  const visited = new Set(["A"]);
  const queue = ["A"];
  const steps = [
    {
      current: "",
      visited: ["A"],
      queue: ["A"],
      line: 0,
      message: "從 A 開始，先把 A 放入 Queue。"
    }
  ];

  while (queue.length) {
    const current = queue.shift();
    steps.push({
      current,
      visited: [...visited],
      queue: [...queue],
      line: 3,
      message: `從 Queue 取出 ${current}，檢查它的鄰居。`
    });

    graph[current].forEach((neighbor) => {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
        steps.push({
          current,
          visited: [...visited],
          queue: [...queue],
          line: 6,
          message: `${neighbor} 尚未拜訪，標記後加入 Queue。`
        });
      }
    });
  }

  steps.push({
    current: "",
    visited: [...visited],
    queue: [],
    line: 2,
    message: "Queue 清空，BFS 完成。"
  });

  return steps;
}

function setupLeadForm() {
  const form = document.querySelector("#lead-form");
  const status = document.querySelector("#form-status");
  if (!form || !status) return;

  const hasSupabaseConfig =
    SUPABASE_CONFIG.url.startsWith("https://") &&
    SUPABASE_CONFIG.anonKey.length > 40;

  const client =
    hasSupabaseConfig && window.supabase
      ? window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey)
      : null;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setFormStatus(status, "", "");

    const submitButton = form.querySelector("button[type='submit']");
    const formData = new FormData(form);
    const lead = {
      name: String(formData.get("name") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      interest: String(formData.get("interest") || "").trim(),
      source: "AlgoPilot website",
      user_agent: navigator.userAgent
    };

    if (!lead.name || !lead.phone || !isEmail(lead.email)) {
      setFormStatus(status, "請確認姓名、電話與 Email 格式。", "is-error");
      return;
    }

    submitButton.disabled = true;

    try {
      if (!client) {
        const pending = JSON.parse(localStorage.getItem("algopilot_pending_leads") || "[]");
        pending.push({ ...lead, savedAt: new Date().toISOString() });
        localStorage.setItem("algopilot_pending_leads", JSON.stringify(pending));
        setFormStatus(
          status,
          "Supabase 尚未載入，資料已暫存於本機。請確認網路可載入 supabase-js CDN。",
          "is-success"
        );
        form.reset();
        return;
      }

      const { error } = await client.from(SUPABASE_CONFIG.table).insert([lead]);
      if (error) throw error;

      setFormStatus(status, "已送出，我們會盡快聯絡你。", "is-success");
      form.reset();
    } catch (error) {
      setFormStatus(status, `送出失敗：${error.message}`, "is-error");
    } finally {
      submitButton.disabled = false;
    }
  });
}

function setFormStatus(element, message, className) {
  element.textContent = message;
  element.className = `form-status ${className}`.trim();
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
