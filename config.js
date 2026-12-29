// config.js — Change this ONE file to rebrand for a new school
window.SCHOOL_CONFIG = {
  schoolName: "Hawthorn Academy",
  campus: "West Jordan Campus",
  brandColor: "#4c1d95",
  navColor: "#3b0764",
  apiUrl: "https://script.google.com/macros/s/AKfycbzwIjnzUwPUGrIwUQJPEniq9-jevs5bUFr4yNPLmFglRUuhIIMDzoT8iBH8j02eBHim/exec",
  defaultRoom: "SpEd Math Room",
  teacherEmailPlaceholder: "e.g., you@yourschool.org",
  stateTests: ["RISE ELA", "RISE Math", "RISE Science", "RISE Writing"],
  participationCodes: ["SA", "PA", "PAA"],
  classes: [
    "Math (Gen Ed)",
    "Math (Resource / SpEd)",
    "ELA (Gen Ed)",
    "Science (Gen Ed)",
    "History / Social Studies"
  ],
  accommodations: [
    "Alternate Location",
    "Calculation Device / Computation Table",
    "Extended Time (up to 2x)",
    "Minimize Distractions",
    "Text-to-Speech (TTS)",
    "Visual Representations / Manipulatives",
    "Scratch Paper",
    "Hard Copy of Guided Notes"
  ],
  // Add or remove students here (use initials/codes on public repos for FERPA)
  students: [
    "Jane Doe",
    "Student A (7th)",
    "Student B (8th)"
  ]
};

// Shared Student Roster, Caseloads, Multi-Active & Verbatim IEP Goals Sync across all Hawthorn pages
window.STUDENT_KEY = "hawthorn_roster_v1";
window.ACTIVE_LIST_KEY = "hawthorn_active_students";
window.CM_KEY = "hawthorn_active_case_manager";

window.DEFAULT_CASE_MANAGERS = [
  "Jared Tukuafu",
  "Ms. Nage",
  "John (Para)",
  "Corinna (Para)"
];

window.GOAL_GENERATORS = {
  division: "Multi-Digit / Long Division",
  word_problems: "Multi-Step Word Problems",
  two_step: "Two-Step Equations",
  two_step_dist: "Two-Step Equations (Distributive Property)",
  exec_func: "Executive Function (15-Min Engagement)",
  ela_comp: "Reading Comprehension (Passage + Questions)",
  ela_fluency: "Reading Fluency (WPM Tracker)",
  ela_write: "Written Expression (Paragraph + Rubric)",
  ela_summary: "Transition: Objective Summary"
};

window.getStudents = function () {
  const saved = JSON.parse(localStorage.getItem(window.STUDENT_KEY) || "null");
  if (Array.isArray(saved) && saved.length) return saved;
  return (window.SCHOOL_CONFIG?.students || ["Jane Doe"]).map(name => ({
    name,
    grade: "",
    previousSchool: "",
    caseManager: "Jared Tukuafu",
    goals: [
      {
        type: "Math",
        text: "Solve grade-level two-step equations with 80% accuracy.",
        generator: "two_step"
      }
    ]
  }));
};

window.saveStudents = function (list) {
  localStorage.setItem(window.STUDENT_KEY, JSON.stringify(list));
  window.refreshGlobalStudentSwitcher();
};

// Case Manager filter helpers
window.getActiveCaseManager = function () {
  return localStorage.getItem(window.CM_KEY) || "ALL";
};

window.setActiveCaseManager = function (cm, reloadPage = false) {
  localStorage.setItem(window.CM_KEY, cm || "ALL");

  const filtered = window.getFilteredStudents();
  const current = window.getActiveStudent();
  if (filtered.length && !filtered.some(s => s.name === current)) {
    window.setActiveStudent(filtered[0].name, false);
  }

  window.refreshGlobalStudentSwitcher();
  window.dispatchEvent(new CustomEvent("hawthorn:caseManagerChanged", { detail: { caseManager: cm } }));
  if (reloadPage) window.location.reload();
};

window.getCaseManagerList = function () {
  const fromDefaults = window.DEFAULT_CASE_MANAGERS || [];
  const fromRoster = window.getStudents()
    .map(s => (s.caseManager || "").trim())
    .filter(Boolean);
  return Array.from(new Set([...fromDefaults, ...fromRoster]));
};

window.getFilteredStudents = function () {
  const list = window.getStudents();
  const cm = window.getActiveCaseManager();
  if (!cm || cm === "ALL") return list;
  return list.filter(s => (s.caseManager || "").trim().toLowerCase() === cm.trim().toLowerCase());
};

window.getActiveStudents = function () {
  const saved = JSON.parse(localStorage.getItem(window.ACTIVE_LIST_KEY) || "null");
  if (Array.isArray(saved) && saved.length) return saved;
  const legacy = localStorage.getItem("hawthorn_active_student");
  return legacy ? [legacy] : [window.getStudents()[0]?.name || "Jane Doe"];
};

window.toggleActiveStudent = function (name) {
  const active = window.getActiveStudents();
  const idx = active.indexOf(name);
  if (idx >= 0) active.splice(idx, 1);
  else active.push(name);
  localStorage.setItem(window.ACTIVE_LIST_KEY, JSON.stringify(active));
  if (active.length) localStorage.setItem("hawthorn_active_student", active[0]);
  window.refreshGlobalStudentSwitcher();
  return active;
};

window.setActiveStudent = function (name, reloadPage = false) {
  localStorage.setItem("hawthorn_active_student", name);
  const active = window.getActiveStudents();
  if (!active.includes(name)) {
    active.unshift(name);
    localStorage.setItem(window.ACTIVE_LIST_KEY, JSON.stringify(active));
  } else {
    const reordered = [name, ...active.filter(n => n !== name)];
    localStorage.setItem(window.ACTIVE_LIST_KEY, JSON.stringify(reordered));
  }
  window.refreshGlobalStudentSwitcher();
  window.dispatchEvent(new CustomEvent("hawthorn:studentChanged", { detail: { name } }));
  if (reloadPage) window.location.reload();
};

window.getActiveStudent = function () {
  return window.getActiveStudents()[0] || window.getStudents()[0]?.name || "Jane Doe";
};

// Global Header Case Manager + Student Switcher (mounts automatically on all staff tabs)
function populateCaseManagerOptions(cmSelect) {
  const activeCM = window.getActiveCaseManager();
  cmSelect.innerHTML = "";

  const allOpt = document.createElement("option");
  allOpt.value = "ALL";
  allOpt.textContent = "All Staff";
  allOpt.style.color = "#0f172a";
  if (activeCM === "ALL") allOpt.selected = true;
  cmSelect.appendChild(allOpt);

  window.getCaseManagerList().forEach(cm => {
    const opt = document.createElement("option");
    opt.value = cm;
    opt.textContent = cm;
    opt.style.color = "#0f172a";
    if (cm === activeCM) opt.selected = true;
    cmSelect.appendChild(opt);
  });
}

function populateSwitcherOptions(select) {
  const list = window.getFilteredStudents();
  const active = window.getActiveStudent();
  select.innerHTML = "";

  if (!list.length) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "No students assigned";
    opt.style.color = "#0f172a";
    select.appendChild(opt);
    return;
  }

  list.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.name;
    opt.textContent = s.grade ? `${s.name} (${s.grade})` : s.name;
    opt.style.color = "#0f172a";
    if (s.name === active) opt.selected = true;
    select.appendChild(opt);
  });
}

function mountGlobalStudentSwitcher() {
  // Hide staff switcher on the student-facing portal
  if (window.location.pathname.toLowerCase().includes("student.html")) return;

  const badge = document.getElementById("active-badge");
  const header = document.querySelector("header");
  if (!badge && !header) return;
  if (document.getElementById("global-switcher-wrap")) return;

  const wrap = document.createElement("div");
  wrap.id = "global-switcher-wrap";
  wrap.style.cssText = "display:flex; align-items:center; gap:8px; flex-wrap:wrap;";

  // Case Manager dropdown
  const cmLabel = document.createElement("span");
  cmLabel.textContent = "CASE MGR:";
  cmLabel.style.cssText = "font-size:11px; font-weight:700; letter-spacing:0.5px; opacity:0.85;";

  const cmSelect = document.createElement("select");
  cmSelect.id = "global-casemanager-select";
  cmSelect.style.cssText =
    "background:rgba(255,255,255,0.2); color:#fff; border:1px solid rgba(255,255,255,0.35); " +
    "border-radius:999px; padding:4px 10px; font-size:12px; font-weight:700; cursor:pointer;";
  populateCaseManagerOptions(cmSelect);
  cmSelect.addEventListener("change", () => {
    window.setActiveCaseManager(cmSelect.value, true);
  });

  // Active Student dropdown
  const label = document.createElement("span");
  label.textContent = "ACTIVE:";
  label.style.cssText = "font-size:11px; font-weight:700; letter-spacing:0.5px; opacity:0.85; margin-left:4px;";

  const select = document.createElement("select");
  select.id = "global-student-select";
  select.style.cssText =
    "background:rgba(255,255,255,0.2); color:#fff; border:1px solid rgba(255,255,255,0.35); " +
    "border-radius:999px; padding:4px 10px; font-size:12px; font-weight:700; cursor:pointer;";
  populateSwitcherOptions(select);
  select.addEventListener("change", () => {
    if (select.value) window.setActiveStudent(select.value, true);
  });

  wrap.appendChild(cmLabel);
  wrap.appendChild(cmSelect);
  wrap.appendChild(label);
  wrap.appendChild(select);

  if (badge) {
    badge.replaceWith(wrap);
  } else if (header) {
    header.appendChild(wrap);
  }
}

window.refreshGlobalStudentSwitcher = function () {
  const cmSelect = document.getElementById("global-casemanager-select");
  if (cmSelect) populateCaseManagerOptions(cmSelect);
  const select = document.getElementById("global-student-select");
  if (select) populateSwitcherOptions(select);
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountGlobalStudentSwitcher);
} else {
  mountGlobalStudentSwitcher();
}
