/**
 * AGPS — Academic Project Page Interactions
 * Clean, lightweight vanilla JS for video chapters, dual-mode walkthrough,
 * side-by-side & all-checkpoint demos, BibTeX copy, and figure lightbox.
 */

const DUAL_MODE_DATA = {
  ag: {
    steps: [
      {
        title: "1. RGB-D Observation",
        desc: "Calibrated workspace view captured when FLOAT detects rollout drift.",
        img: "assets/images/ball_rgb.png",
        alt: "Ball PickPlace RGB observation"
      },
      {
        title: "2. Grounded Keypoints",
        desc: "Stage 1 selects Action Guidance and grounds 2D/3D keypoints for ball and tray.",
        img: "assets/images/ball_grounded_points.png",
        alt: "Ball PickPlace grounded keypoints"
      },
      {
        title: "3. Corrective Waypoints",
        desc: "Stage 2 synthesizes straight-line motion and gripper primitives into <em>B<sub>o</sub></em> and <em>B<sub>i</sub></em>.",
        img: "assets/images/ball_waypoints.png",
        alt: "Ball PickPlace corrective waypoints"
      }
    ],
    note: "<strong>Action Guidance (AG)</strong> is selected when grounded visual geometry supports a structured corrective motion (e.g., Ball PickPlace, Chinese Knot Hanging). Executed transitions are stored in both the online buffer <em>B<sub>o</sub></em> and the intervention buffer <em>B<sub>i</sub></em>."
  },
  ep: {
    steps: [
      {
        title: "1. RGB-D Observation",
        desc: "Sub-millimeter rigid assembly exceeds direct open-loop VLM waypoint precision.",
        img: "assets/images/usb_rgb.png",
        alt: "USB Insertion RGB observation"
      },
      {
        title: "2. Socket Anchor Grounding",
        desc: "Stage 1 selects Exploration Pruning and grounds the socket anchor in 3D.",
        img: "assets/images/usb_grounded_points.png",
        alt: "USB Insertion socket anchor"
      },
      {
        title: "3. 3D Exploration Box",
        desc: "Stage 2 installs an axis-aligned 3D box; RL masters fine alignment inside it.",
        img: "assets/images/usb_exploration_region.png",
        alt: "USB Insertion 3D exploration box"
      }
    ],
    note: "<strong>Exploration Pruning (EP)</strong> is selected when geometry defines a task-relevant search region but is insufficient for sub-millimeter contact waypoints (e.g., USB Insertion). Clipped policy transitions remain policy-generated experience stored only in <em>B<sub>o</sub></em>."
  }
};

const DEMO_TASKS = {
  usb_insertion: {
    name: "USB Insertion",
    baselineName: "HIL-SERL",
    summary: "6-DoF rigid precision assembly (SERL backbone). AGPS confines search via Exploration Pruning and reaches 100% success at 800 steps.",
    defaultStage: 2,
    stages: [
      { label: "400",   agps: { step: "400 steps",   rate: "60%",  src: "assets/videos/usb_insertion/agps_400_60pct.mp4" },   hil: { step: "400 steps",   rate: "0%",   src: "assets/videos/usb_insertion/hil_serl_400_0pct.mp4" } },
      { label: "600",   agps: { step: "600 steps",   rate: "90%",  src: "assets/videos/usb_insertion/agps_600_90pct.mp4" },   hil: { step: "600 steps",   rate: "70%",  src: "assets/videos/usb_insertion/hil_serl_600_70pct.mp4" } },
      { label: "800",   agps: { step: "800 steps",   rate: "100%", src: "assets/videos/usb_insertion/agps_800_100pct.mp4" },  hil: { step: "800 steps",   rate: "90%",  src: "assets/videos/usb_insertion/hil_serl_800_90pct.mp4" } },
      { label: "1,000", agps: { step: "1,000 steps", rate: "100%", src: "assets/videos/usb_insertion/agps_1000_100pct.mp4" }, hil: { step: "1,000 steps", rate: "100%", src: "assets/videos/usb_insertion/hil_serl_1000_100pct.mp4" } }
    ]
  },
  chinese_knot: {
    name: "Chinese Knot Hanging",
    baselineName: "HIL-SERL",
    summary: "6-DoF linear deformable manipulation (SERL backbone). Action Guidance provides structured approach-and-lowering waypoints, reaching 100% at 4K steps.",
    defaultStage: 3,
    stages: [
      { label: "1K", agps: { step: "1,000 steps", rate: "10%",  src: "assets/videos/chinese_knot/agps_1000_10pct.mp4" },  hil: { step: "1,000 steps", rate: "0%",  src: "assets/videos/chinese_knot/hil_serl_1000_0pct.mp4" } },
      { label: "2K", agps: { step: "2,000 steps", rate: "20%",  src: "assets/videos/chinese_knot/agps_2000_20pct.mp4" },  hil: { step: "2,000 steps", rate: "40%", src: "assets/videos/chinese_knot/hil_serl_2000_40pct.mp4" } },
      { label: "3K", agps: { step: "3,000 steps", rate: "90%",  src: "assets/videos/chinese_knot/agps_3000_90pct.mp4" },  hil: { step: "3,000 steps", rate: "80%", src: "assets/videos/chinese_knot/hil_serl_3000_80pct.mp4" } },
      { label: "4K", agps: { step: "4,000 steps", rate: "100%", src: "assets/videos/chinese_knot/agps_4000_100pct.mp4" }, hil: { step: "4,000 steps", rate: "90%", src: "assets/videos/chinese_knot/hil_serl_4000_90pct.mp4" } }
    ]
  },
  ball_pickplace: {
    name: "Ball PickPlace",
    baselineName: "HIL-SERL",
    summary: "7-DoF soft-object pick-and-place with open initial gripper (SERL backbone). AGPS reaches 70% at 14K steps vs. 40% at 16K for HIL-SERL.",
    defaultStage: 2,
    stages: [
      { label: "4.5K vs 6K",  agps: { step: "4,500 steps",  rate: "30%", src: "assets/videos/ball_pickplace/agps_4500_30pct.mp4" },  hil: { step: "6,000 steps",  rate: "10%", src: "assets/videos/ball_pickplace/hil_serl_6000_10pct.mp4" } },
      { label: "9.5K vs 11K", agps: { step: "9,500 steps",  rate: "50%", src: "assets/videos/ball_pickplace/agps_9500_50pct.mp4" },  hil: { step: "11,000 steps", rate: "20%", src: "assets/videos/ball_pickplace/hil_serl_11000_20pct.mp4" } },
      { label: "14K vs 16K",  agps: { step: "14,000 steps", rate: "70%", src: "assets/videos/ball_pickplace/agps_14000_70pct.mp4" }, hil: { step: "16,000 steps", rate: "40%", src: "assets/videos/ball_pickplace/hil_serl_16000_40pct.mp4" } },
      { label: "18.5K vs 21K",agps: { step: "18,500 steps", rate: "80%", src: "assets/videos/ball_pickplace/agps_18500_80pct.mp4" }, hil: { step: "21,000 steps", rate: "70%", src: "assets/videos/ball_pickplace/hil_serl_21000_70pct.mp4" } },
      { label: "23K vs 27K",  agps: { step: "23,000 steps", rate: "80%", src: "assets/videos/ball_pickplace/agps_23000_80pct.mp4" }, hil: { step: "27,000 steps", rate: "80%", src: "assets/videos/ball_pickplace/hil_serl_27000_80pct.mp4" } }
    ]
  },
  towel_folding: {
    name: "Towel Folding",
    baselineName: "HIL-ConRFT",
    summary: "7-DoF multi-stage deformable cloth folding during online VLA reinforcement fine-tuning (Cal-ConRFT backbone). AGPS reaches 100% at 92K steps vs. 80% for HIL-ConRFT.",
    defaultStage: 5,
    stages: [
      { label: "72K", agps: { step: "72,000 steps", rate: "10%",  src: "assets/videos/towel_folding/agps_72000_10pct.mp4" },  hil: { step: "72,000 steps", rate: "20%", src: "assets/videos/towel_folding/hil_conrft_72000_20pct.mp4" } },
      { label: "76K", agps: { step: "76,000 steps", rate: "50%",  src: "assets/videos/towel_folding/agps_76000_50pct.mp4" },  hil: { step: "76,000 steps", rate: "30%", src: "assets/videos/towel_folding/hil_conrft_76000_30pct.mp4" } },
      { label: "80K", agps: { step: "80,000 steps", rate: "50%",  src: "assets/videos/towel_folding/agps_80000_50pct.mp4" },  hil: { step: "80,000 steps", rate: "50%", src: "assets/videos/towel_folding/hil_conrft_80000_50pct.mp4" } },
      { label: "84K", agps: { step: "84,000 steps", rate: "70%",  src: "assets/videos/towel_folding/agps_84000_70pct.mp4" },  hil: { step: "84,000 steps", rate: "40%", src: "assets/videos/towel_folding/hil_conrft_84000_40pct.mp4" } },
      { label: "88K", agps: { step: "88,000 steps", rate: "60%",  src: "assets/videos/towel_folding/agps_88000_60pct.mp4" },  hil: { step: "88,000 steps", rate: "60%", src: "assets/videos/towel_folding/hil_conrft_88000_60pct.mp4" } },
      { label: "92K", agps: { step: "92,000 steps", rate: "100%", src: "assets/videos/towel_folding/agps_92000_100pct.mp4" }, hil: { step: "92,000 steps", rate: "80%", src: "assets/videos/towel_folding/hil_conrft_92000_80pct.mp4" } }
    ]
  }
};

document.addEventListener("DOMContentLoaded", () => {
  initMainVideoChapters();
  initDualModeWalkthrough();
  initDemoShowcase();
  initBibtexCopy();
  initLightbox();
});

function initMainVideoChapters() {
  const video = document.getElementById("main-overview-video");
  const btns = Array.from(document.querySelectorAll(".chapter-btn[data-seek]"));
  if (!video || !btns.length) return;

  const chapters = btns.map((el) => ({ el, time: parseFloat(el.dataset.seek) }));

  function updateActive(t) {
    let idx = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (t + 0.15 >= chapters[i].time) idx = i;
    }
    chapters.forEach((c, i) => c.el.classList.toggle("active", i === idx));
  }

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = parseFloat(btn.dataset.seek);
      const seekNow = () => {
        video.currentTime = target;
        video.play().catch(() => {});
        updateActive(target);
      };
      if (video.readyState >= 1) {
        seekNow();
      } else {
        video.addEventListener("loadedmetadata", seekNow, { once: true });
        video.load();
      }
    });
  });

  video.addEventListener("timeupdate", () => updateActive(video.currentTime));
}

function initDualModeWalkthrough() {
  const buttons = Array.from(document.querySelectorAll("[data-mode-btn]"));
  const container = document.getElementById("walkthrough-steps");
  const noteEl = document.getElementById("mode-footer-note");

  function renderMode(key) {
    const data = DUAL_MODE_DATA[key];
    if (!data || !container) return;
    container.innerHTML = data.steps
      .map(
        (s) => `
        <div class="walkthrough-col">
          <img src="${s.img}" alt="${s.alt}" class="zoomable-img" loading="lazy" />
          <div class="wt-cap">
            <strong>${s.title}</strong>
            ${s.desc}
          </div>
        </div>`
      )
      .join("");
    if (noteEl) noteEl.innerHTML = data.note;
    bindZoomableImages(container);
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderMode(btn.dataset.modeBtn);
    });
  });

  renderMode("ag");
}

function initDemoShowcase() {
  let activeTask = "usb_insertion";
  let activeStageIdx = DEMO_TASKS[activeTask].defaultStage;
  let activeView = "compare";
  let playbackSpeed = 1;

  const taskTabs = Array.from(document.querySelectorAll(".task-tab"));
  const viewBtns = Array.from(document.querySelectorAll("[data-demo-view]"));
  const speedBtns = Array.from(document.querySelectorAll("[data-demo-speed]"));

  const descEl = document.getElementById("demo-task-desc");
  const ckptBar = document.getElementById("checkpoint-bar");
  const syncControls = document.getElementById("sync-controls-bar");
  const comparePanel = document.getElementById("demo-compare-panel");
  const gridPanel = document.getElementById("demo-grid-panel");

  const agpsVideo = document.getElementById("compare-video-agps");
  const hilVideo = document.getElementById("compare-video-hil");
  const agpsStepEl = document.getElementById("compare-step-agps");
  const agpsRateEl = document.getElementById("compare-rate-agps");
  const hilNameEl = document.getElementById("compare-name-hil");
  const hilStepEl = document.getElementById("compare-step-hil");
  const hilRateEl = document.getElementById("compare-rate-hil");
  const syncPlayBtn = document.getElementById("sync-play-btn");
  const syncRestartBtn = document.getElementById("sync-restart-btn");

  function setVideoSrc(videoEl, src) {
    if (!videoEl || videoEl.getAttribute("data-src") === src) return;
    videoEl.setAttribute("data-src", src);
    videoEl.src = src;
    videoEl.load();
    videoEl.playbackRate = playbackSpeed;
    videoEl.play().catch(() => {});
  }

  function applySpeed() {
    [agpsVideo, hilVideo, ...gridPanel.querySelectorAll("video")].forEach((v) => {
      if (v) v.playbackRate = playbackSpeed;
    });
  }

  function renderCheckpoints() {
    const task = DEMO_TASKS[activeTask];
    ckptBar.innerHTML =
      `<span class="ckpt-list-label">Steps:</span>` +
      task.stages
        .map(
          (st, idx) =>
            `<button class="ckpt-btn ${idx === activeStageIdx ? "active" : ""}" data-stage-idx="${idx}">${st.label}</button>`
        )
        .join("");

    ckptBar.querySelectorAll(".ckpt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeStageIdx = parseInt(btn.dataset.stageIdx, 10);
        renderCheckpoints();
        renderCompare();
      });
    });
  }

  function renderCompare() {
    const task = DEMO_TASKS[activeTask];
    const stage = task.stages[activeStageIdx] || task.stages[0];

    agpsStepEl.textContent = stage.agps.step;
    agpsRateEl.textContent = stage.agps.rate;
    hilNameEl.textContent = task.baselineName;
    hilStepEl.textContent = stage.hil.step;
    hilRateEl.textContent = stage.hil.rate;

    setVideoSrc(agpsVideo, stage.agps.src);
    setVideoSrc(hilVideo, stage.hil.src);
    if (syncPlayBtn) syncPlayBtn.textContent = "Pause";
  }

  function renderGrid() {
    const task = DEMO_TASKS[activeTask];
    const buildItems = (key) =>
      task.stages
        .map(
          (st) => `
          <div class="prog-item">
            <video controls loop muted playsinline preload="metadata" src="${st[key].src}"></video>
            <div class="prog-item-cap">
              <span>${st[key].step}</span>
              <strong>${st[key].rate}</strong>
            </div>
          </div>`
        )
        .join("");

    gridPanel.innerHTML = `
      <div class="prog-group">
        <div class="prog-group-title ours-name">AGPS (Ours)</div>
        <div class="prog-grid">${buildItems("agps")}</div>
      </div>
      <div class="prog-group">
        <div class="prog-group-title">${task.baselineName}</div>
        <div class="prog-grid">${buildItems("hil")}</div>
      </div>
    `;

    gridPanel.querySelectorAll("video").forEach((v) => {
      v.playbackRate = playbackSpeed;
      v.addEventListener("loadedmetadata", () => { v.playbackRate = playbackSpeed; });
    });
  }

  function render() {
    const task = DEMO_TASKS[activeTask];
    if (descEl) descEl.textContent = task.summary;

    if (activeView === "compare") {
      ckptBar.classList.remove("hidden");
      if (syncControls) syncControls.classList.remove("hidden");
      comparePanel.classList.remove("hidden");
      gridPanel.classList.add("hidden");
      gridPanel.querySelectorAll("video").forEach((v) => v.pause());
      renderCheckpoints();
      renderCompare();
    } else {
      ckptBar.classList.add("hidden");
      if (syncControls) syncControls.classList.add("hidden");
      comparePanel.classList.add("hidden");
      gridPanel.classList.remove("hidden");
      if (agpsVideo) agpsVideo.pause();
      if (hilVideo) hilVideo.pause();
      renderGrid();
    }
  }

  taskTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      taskTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeTask = tab.dataset.task;
      activeStageIdx = DEMO_TASKS[activeTask].defaultStage;
      render();
    });
  });

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      viewBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeView = btn.dataset.demoView;
      render();
    });
  });

  speedBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      speedBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      playbackSpeed = parseFloat(btn.dataset.demoSpeed);
      applySpeed();
    });
  });

  if (syncPlayBtn) {
    syncPlayBtn.addEventListener("click", () => {
      if (activeView !== "compare") return;
      const play = agpsVideo.paused && hilVideo.paused;
      if (play) {
        agpsVideo.play().catch(() => {});
        hilVideo.play().catch(() => {});
        syncPlayBtn.textContent = "Pause";
      } else {
        agpsVideo.pause();
        hilVideo.pause();
        syncPlayBtn.textContent = "Play";
      }
    });
  }

  if (syncRestartBtn) {
    syncRestartBtn.addEventListener("click", () => {
      if (activeView !== "compare") return;
      agpsVideo.currentTime = 0;
      hilVideo.currentTime = 0;
      agpsVideo.playbackRate = playbackSpeed;
      hilVideo.playbackRate = playbackSpeed;
      agpsVideo.play().catch(() => {});
      hilVideo.play().catch(() => {});
      if (syncPlayBtn) syncPlayBtn.textContent = "Pause";
    });
  }

  [agpsVideo, hilVideo].forEach((v) => {
    if (v) v.addEventListener("loadedmetadata", () => { v.playbackRate = playbackSpeed; });
  });

  render();
}

function initBibtexCopy() {
  const btn = document.getElementById("copy-bibtex-btn");
  const code = document.getElementById("bibtex-code");
  if (!btn || !code) return;

  btn.addEventListener("click", async () => {
    const text = code.textContent.trim();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand("copy");
      sel.removeAllRanges();
    }
    btn.textContent = "Copied";
    setTimeout(() => { btn.textContent = "Copy"; }, 1600);
  });
}

function bindZoomableImages(root = document) {
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  if (!lb || !lbImg) return;

  root.querySelectorAll(".zoomable-img").forEach((img) => {
    if (img.dataset.zoomBound) return;
    img.dataset.zoomBound = "true";
    img.addEventListener("click", () => {
      lbImg.src = img.src;
      lbImg.alt = img.alt || "";
      lb.classList.add("open");
    });
  });
}

function initLightbox() {
  const lb = document.getElementById("lightbox");
  if (!lb) return;
  bindZoomableImages(document);
  lb.addEventListener("click", () => lb.classList.remove("open"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") lb.classList.remove("open");
  });
}
