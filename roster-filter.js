(function () {
  const ROSTER_KEY = "hawthorn_roster_v1";

  function getRoster() {
    try { return JSON.parse(localStorage.getItem(ROSTER_KEY) || "[]"); }
    catch { return []; }
  }

  function getGoalCategories(goals) {
    const cats = new Set();
    (goals || []).forEach(g => {
      const text = (typeof g === "string" ? g : g.text || "").toLowerCase();
      const type = typeof g === "string" ? "" : (g.checkType || "");
      if (["2step", "sub", "mult"].includes(type) || /(math|equation|subtract|multipl|algebra|fraction|number|calculation)/i.test(text)) {
        cats.add("math");
      }
      if (type === "ela_comp" || /(read|comprehen|fluency|decode|main idea|vocabulary|passage)/i.test(text)) {
        cats.add("reading");
      }
      if (type === "ela_write" || /(writ|paragraph|essay|sentence|summary|spell|grammar)/i.test(text)) {
        cats.add("writing");
      }
      if (/(behav|on-task|on task|self-reg|transition|social|coping|attention|focus|executive)/i.test(text)) {
        cats.add("behavior");
      }
    });
    return cats;
  }

  function filterRoster(roster, { name = "", cm = "", grade = "", goal = "" } = {}) {
    const fName = name.trim().toLowerCase();
    const fCm = cm.toLowerCase();
    const fGrade = grade.toLowerCase();
    const fGoal = goal.toLowerCase();

    return roster
      .map((s, idx) => ({ s, idx }))
      .filter(({ s }) => {
        if (fName && !(s.name || "").toLowerCase().includes(fName)) return false;
        if (fCm && (s.caseManager || "").toLowerCase() !== fCm) return false;
        if (fGrade && !(s.grade || "").toLowerCase().includes(fGrade)) return false;
        if (fGoal && !getGoalCategories(s.goals).has(fGoal)) return false;
        return true;
      });
  }

  // Renders the 4-control filter bar into any container and calls onChange(filtered)
  window.mountRosterFilter = function (containerId, onChange) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div style="display:flex; gap:8px; flex-wrap:wrap; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:10px; align-items:center; margin-bottom:12px;">
        <input type="text" data-rf="name" placeholder="Search name..." style="flex:1; min-width:140px; padding:7px 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;" />
        <select data-rf="cm" style="min-width:140px; padding:7px 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
          <option value="">All Case Managers</option>
          <option value="Tukuafu">Tukuafu</option>
          <option value="Ward">Ward</option>
          <option value="Quinonez">Quinonez</option>
          <option value="Nage">Nage</option>
          <option value="Allen">Allen</option>
        </select>
        <select data-rf="grade" style="min-width:100px; padding:7px 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
          <option value="">All Grades</option>
          <option value="7">7th</option>
          <option value="8">8th</option>
          <option value="9">9th</option>
        </select>
        <select data-rf="goal" style="min-width:125px; padding:7px 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
          <option value="">All Goal Types</option>
          <option value="math">Math</option>
          <option value="reading">Reading</option>
          <option value="writing">Writing</option>
          <option value="behavior">Behavior</option>
        </select>
        <button type="button" data-rf="reset" style="padding:7px 12px; border:1px solid #cbd5e1; background:#fff; border-radius:6px; font-size:12px; font-weight:700; cursor:pointer;">Reset</button>
      </div>
    `;

    const els = {
      name: container.querySelector('[data-rf="name"]'),
      cm: container.querySelector('[data-rf="cm"]'),
      grade: container.querySelector('[data-rf="grade"]'),
      goal: container.querySelector('[data-rf="goal"]'),
      reset: container.querySelector('[data-rf="reset"]')
    };

    const emit = () => {
      const results = filterRoster(getRoster(), {
        name: els.name.value,
        cm: els.cm.value,
        grade: els.grade.value,
        goal: els.goal.value
      });
      onChange(results);
    };

    els.name.addEventListener("input", emit);
    els.cm.addEventListener("change", emit);
    els.grade.addEventListener("change", emit);
    els.goal.addEventListener("change", emit);
    els.reset.addEventListener("click", () => {
      els.name.value = "";
      els.cm.value = "";
      els.grade.value = "";
      els.goal.value = "";
      emit();
    });

    emit();
  };

  window.getGoalCategories = getGoalCategories;
})();
