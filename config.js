// config.js — Change this ONE file to rebrand for a new school
window.SCHOOL_CONFIG = {
  schoolName: "Hawthorn Academy",
  campus: "West Jordan Campus",
  brandColor: "#4c1d95",
  navColor: "#3b0764",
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
  return active;
};

window.setActiveStudent = function (name) {
  localStorage.setItem("hawthorn_active_student", name);
  const active = window.getActiveStudents();
  if (!active.includes(name)) {
    active.push(name);
    localStorage.setItem(window.ACTIVE_LIST_KEY, JSON.stringify(active));
  }
};

window.getActiveStudent = function () {
  return window.getActiveStudents()[0] || window.getStudents()[0]?.name || "Jane Doe";
};
