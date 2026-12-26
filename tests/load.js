const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function (...files) {
  for (const f of ['core', 'questions', 'questions_edu', 'questions_more', 'classes', 'jobs', 'assist', 'monsters', 'battle', 'burst', ...files])
    vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8'), { filename: f + '.js' });
  return globalThis.FP;
};
