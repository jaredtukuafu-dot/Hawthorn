// Hawthorn Academy — Template-Based IEP Progress Check Generators
// Generates fresh problems with guaranteed clean answers (100% client-side)

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const GENERATORS = {
  // Two-step equations: ax + b = c (generates x first for clean integers)
  two_step_eq: () => {
    const x = randInt(-10, 10);
    const a = randInt(2, 9);
    const b = randInt(-15, 15);
    const c = a * x + b;
    const sign = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    return { prompt: `${a}x ${sign} = ${c}`, answer: `x = ${x}` };
  },

  // Variables on both sides: ax + b = cx + d
  vars_both_sides: () => {
    const x = randInt(-10, 10);
    let a = randInt(2, 9);
    let c = randInt(1, 8);
    if (a === c) a += 1;
    const b = randInt(-12, 12);
    const d = (a - c) * x + b;
    const bSign = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    const dSign = d >= 0 ? `+ ${d}` : `- ${Math.abs(d)}`;
    return { prompt: `${a}x ${bSign} = ${c}x ${dSign}`, answer: `x = ${x}` };
  },

  // Double-digit subtraction with regrouping required
  sub_regroup: () => {
    const topTens = randInt(3, 9);
    const botTens = randInt(1, topTens - 1);
    const botOnes = randInt(2, 9);
    const topOnes = randInt(0, botOnes - 1);
    const a = topTens * 10 + topOnes;
    const b = botTens * 10 + botOnes;
    return { prompt: `${a} - ${b} = ___`, answer: `${a - b}` };
  },

  // 2-digit x 1-digit multiplication
  mul_2x1: () => {
    const a = randInt(12, 99);
    const b = randInt(2, 9);
    return { prompt: `${a} × ${b} = ___`, answer: `${a * b}` };
  }
};

// Main function your HTML page will call
window.generateProgressCheck = function (generatorType, count = 5) {
  const fn = GENERATORS[generatorType] || GENERATORS.two_step_eq;
  const problems = [];
  for (let i = 0; i < count; i++) {
    problems.push(fn());
  }
  return problems;
};
