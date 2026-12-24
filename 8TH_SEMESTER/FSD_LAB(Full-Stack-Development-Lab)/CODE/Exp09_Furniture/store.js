// Simple JSON-file persistence
const fs = require('fs');
const path = require('path');
const FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');

function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err; // never overwrite a damaged data file
  }
}

function save(items) {
  fs.writeFileSync(FILE + '.tmp', JSON.stringify(items, null, 2));
  fs.renameSync(FILE + '.tmp', FILE);
}

module.exports = { load, save };
