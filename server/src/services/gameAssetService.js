const fs = require('fs');
const path = require('path');

const gamesRoot = path.resolve(__dirname, '../../../games');

function gameEntryPath(slug) {
  if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  const entryPath = path.resolve(gamesRoot, slug, 'index.html');
  if (!entryPath.startsWith(`${gamesRoot}${path.sep}`)) return null;
  return entryPath;
}

function gameEntryExists(slug) {
  const entryPath = gameEntryPath(slug);
  return Boolean(entryPath && fs.existsSync(entryPath) && fs.statSync(entryPath).isFile());
}

module.exports = { gameEntryExists };
