const STORAGE_KEY = "uljin_trip_planner_v1";

const DEFAULT_STATE = {
  selectedOption: "none",
  activeDay: "1",
  memo: "",
  packing: [
    { id: "p1", text: "겉옷 (동굴·바닷바람 대비)", done: false },
    { id: "p2", text: "편한 운동화", done: false },
    { id: "p3", text: "충전기 / 보조배터리", done: false },
    { id: "p4", text: "수영복 / 세면도구 (온천용)", done: false }
  ],
  schedules: {
    "1": [
      { id: "d1-1", time: "12:00", place: "후포항 점심 식사", note: "울진 남부 도착, 대게/해산물 식사", done: false },
      { id: "d1-2", time: "14:00", place: "등기산스카이워크", note: "월요일 휴무, 09:00~18:00 운영 (강풍 시 확인)", done: false },
      { id: "d1-3", time: "16:00", place: "월송정 소나무숲 산책", note: "바닷가 소나무숲 힐링 산책", done: false },
      { id: "d1-4", time: "18:00", place: "숙소 체크인 및 저녁", note: "후포 또는 망양정/울진읍 인근", done: false }
    ],
    "2": [
      { id: "d2-1", time: "09:30", place: "성류굴 탐방", note: "월요일 휴무, 08:30~17:00 운영 (겉옷 챙기기)", done: false },
      { id: "d2-2", time: "11:30", place: "왕피천공원 & 케이블카", note: "점심 식사 전후 여유롭게 관람", done: false },
      { id: "d2-3", time: "14:30", place: "망양정 & 해수욕장", note: "동해 전망 감상 및 카페 휴식", done: false },
      { id: "d2-4", time: "16:30", place: "불영사 / 불영계곡 드라이브", note: "산사 산책 후 북부로 이동", done: false }
    ],
    "3": [
      { id: "d3-1", time: "10:00", place: "죽변항 & 죽변등대", note: "하트해변 산책 (스카이레일은 휴장 여부 확인 필요)", done: false },
      { id: "d3-2", time: "12:00", place: "국립해양과학관", note: "수중전망대 관람 및 점심 식사", done: false },
      { id: "d3-3", time: "15:00", place: "덕구온천스파월드", note: "여행 피로 풀기 후 귀가 (운영시간 사전 확인)", done: false }
    ]
  }
};

const OPTION_DESCS = {
  none: "남부(후포) → 중부(성류굴·망양정) → 북부(죽변·덕구온천) 코스",
  yeongdeok: "Day 1 오전에 영덕 강구항을 경유해 울진 남부(후포)로 올라오는 코스",
  samcheok: "Day 3 마지막에 울진 북부에서 삼척 장호항까지 들르는 코스"
};

let state = loadState();

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }
  return structuredClone(DEFAULT_STATE);
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updateProgress();
}

function updateProgress() {
  const allItems = Object.values(state.schedules).flat();
  const total = allItems.length;
  const doneCount = allItems.filter(item => item.done).length;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  document.getElementById("progress-percent").textContent = `${percent}% (${doneCount}/${total})`;
  document.getElementById("progress-fill").style.width = `${percent}%`;
}

function renderSchedule() {
  const listEl = document.getElementById("schedule-list");
  const day = state.activeDay;
  if (day === "checklist") return;

  const items = state.schedules[day] || [];
  listEl.innerHTML = "";

  items.forEach(item => {
    const div = document.createElement("div");
    div.className = `schedule-item ${item.done ? "done" : ""}`;
    const mapUrl = `https://map.naver.com/p/search/${encodeURIComponent(item.place)}`;

    div.innerHTML = `
      <input type="checkbox" ${item.done ? "checked" : ""} />
      <div class="item-content">
        <div class="item-header">
          <span class="item-time">${escapeHtml(item.time)}</span>
          <span class="item-place">${escapeHtml(item.place)}</span>
        </div>
        ${item.note ? `<p class="item-note">${escapeHtml(item.note)}</p>` : ""}
        <div class="item-actions">
          <a class="map-link" href="${mapUrl}" target="_blank" rel="noopener noreferrer">네이버지도 검색 ↗</a>
          <button type="button" class="btn-delete">삭제</button>
        </div>
      </div>
    `;

    div.querySelector("input[type='checkbox']").addEventListener("change", (e) => {
      item.done = e.target.checked;
      saveState();
      renderSchedule();
    });

    div.querySelector(".btn-delete").addEventListener("click", () => {
      state.schedules[day] = state.schedules[day].filter(i => i.id !== item.id);
      saveState();
      renderSchedule();
    });

    listEl.appendChild(div);
  });
}

function renderPacking() {
  const listEl = document.getElementById("packing-list");
  listEl.innerHTML = "";

  state.packing.forEach(item => {
    const div = document.createElement("div");
    div.className = `packing-item ${item.done ? "done" : ""}`;
    div.innerHTML = `
      <input type="checkbox" ${item.done ? "checked" : ""} />
      <span style="flex:1;">${escapeHtml(item.text)}</span>
      <button type="button" class="btn-delete">삭제</button>
    `;

    div.querySelector("input").addEventListener("change", (e) => {
      item.done = e.target.checked;
      saveState();
      renderPacking();
    });

    div.querySelector(".btn-delete").addEventListener("click", () => {
      state.packing = state.packing.filter(p => p.id !== item.id);
      saveState();
      renderPacking();
    });

    listEl.appendChild(div);
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// 경유지 옵션 버튼
document.querySelectorAll(".option-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const option = btn.dataset.option;
    state.selectedOption = option;

    // 기존 경유지 항목 제거 후 새로 반영
    state.schedules["1"] = state.schedules["1"].filter(i => i.id !== "opt-yeongdeok");
    state.schedules["3"] = state.schedules["3"].filter(i => i.id !== "opt-samcheok");

    if (option === "yeongdeok") {
      state.schedules["1"].unshift({
        id: "opt-yeongdeok",
        time: "10:30",
        place: "영덕 강구항 (경유)",
        note: "해안 드라이브 및 대게거리 구경 후 울진 이동",
        done: false
      });
    } else if (option === "samcheok") {
      state.schedules["3"].push({
        id: "opt-samcheok",
        time: "17:00",
        place: "삼척 장호항 (경유)",
        note: "울진 북부에서 올라가 해변·항구 구경",
        done: false
      });
    }

    updateOptionUI();
    saveState();
    renderSchedule();
  });
});

function updateOptionUI() {
  document.querySelectorAll(".option-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.option === state.selectedOption);
  });
  document.getElementById("option-desc").textContent = OPTION_DESCS[state.selectedOption] || "";
}

// 탭 전환
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const day = btn.dataset.day;
    state.activeDay = day;

    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const scheduleSection = document.getElementById("schedule-section");
    const extraSection = document.getElementById("extra-section");

    if (day === "checklist") {
      scheduleSection.classList.add("hidden");
      extraSection.classList.remove("hidden");
      renderPacking();
    } else {
      scheduleSection.classList.remove("hidden");
      extraSection.classList.add("hidden");
      renderSchedule();
    }
    saveState();
  });
});

// 일정 추가
document.getElementById("add-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const time = document.getElementById("input-time").value.trim();
  const place = document.getElementById("input-place").value.trim();
  const note = document.getElementById("input-note").value.trim();

  if (!time || !place) return;

  state.schedules[state.activeDay].push({
    id: `custom-${Date.now()}`,
    time,
    place,
    note,
    done: false
  });

  e.target.reset();
  saveState();
  renderSchedule();
});

// 준비물 추가
document.getElementById("packing-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("packing-input");
  const text = input.value.trim();
  if (!text) return;

  state.packing.push({
    id: `p-${Date.now()}`,
    text,
    done: false
  });
  input.value = "";
  saveState();
  renderPacking();
});

// 자유 메모 자동 저장
const memoEl = document.getElementById("free-memo");
memoEl.value = state.memo || "";
memoEl.addEventListener("input", () => {
  state.memo = memoEl.value;
  saveState();
});

// 초기화 버튼
document.getElementById("reset-btn").addEventListener("click", () => {
  if (confirm("체크 상태와 추가한 일정을 모두 기본값으로 되돌릴까요?")) {
    state = structuredClone(DEFAULT_STATE);
    memoEl.value = "";
    saveState();
    updateOptionUI();
    renderSchedule();
    renderPacking();
  }
});

// 초기 렌더링
updateOptionUI();
updateProgress();
renderSchedule();