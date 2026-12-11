// Practice challenge: Student Grade Calculator.
//   reads students.json, works out each average and letter grade,
//   writes grades.json and prints a table. Run with: node grades.js
const fs = require('fs/promises');
const path = require('path');

// A (90+), B (80+), C (70+), D (60+), F (below 60)
function letter(average) {
  if (average >= 90) return 'A';
  if (average >= 80) return 'B';
  if (average >= 70) return 'C';
  if (average >= 60) return 'D';
  return 'F';
}

function grade({ name, scores }) {
  const average = scores.reduce((sum, n) => sum + n, 0) / scores.length;
  // the grade uses the exact average; rounding is only for display
  return { name, scores, average: Number(average.toFixed(2)), grade: letter(average) };
}

async function main() {
  const input = path.join(__dirname, 'students.json');
  const output = path.join(__dirname, 'grades.json');

  const students = JSON.parse(await fs.readFile(input, 'utf8'));
  const results = students.map(grade);
  await fs.writeFile(output, JSON.stringify(results, null, 2) + '\n');

  console.table(
    results.map((r) => ({ Name: r.name, Scores: r.scores.join(', '), Average: r.average.toFixed(2), Grade: r.grade })),
  );
  console.log(`Saved ${results.length} results to grades.json`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`Could not calculate grades: ${err.message}`);
    process.exitCode = 1;
  });
}

module.exports = { letter, grade };
