// Exercise 3: print the name and size of every file in the current directory.
const fs = require('fs/promises');

async function listFiles(directory = '.') {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile()) continue; // skip folders
    const { size } = await fs.stat(`${directory}/${entry.name}`);
    console.log(`${entry.name}: ${size} bytes`);
  }
}

listFiles().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
