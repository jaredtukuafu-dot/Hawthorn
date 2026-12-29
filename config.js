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

// Shared Student Roster & IEP Sync across all Hawthorn pages
window.STUDENT_KEY = "hawthorn_roster_v1";

window.getStudents = function () {
  const saved = JSON.parse(localStorage.getItem(window.STUDENT_KEY) || "null");
  if (Array.isArray(saved) && saved.length) return saved;
  return (window.SCHOOL_CONFIG?.students || ["Jane Doe"]).map(name => ({
    name,
    grade: "",
    previousSchool: "",
    goals: ["Two-Step Equations"]
  }));
};

window.saveStudents = function (list) {
  localStorage.setItem(window.STUDENT_KEY, JSON.stringify(list));
};

window.setActiveStudent = function (name) {
  localStorage.setItem("hawthorn_active_student", name);
};

window.getActiveStudent = function () {
  return localStorage.getItem("hawthorn_active_student") || window.getStudents()[0]?.name || "Jane Doe";
};
