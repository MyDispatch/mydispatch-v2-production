const fs = require('fs');
console.log('MyDispatch Quality Check');
console.log('========================');
let ok = 0, fail = 0;
['package.json', 'next.config.mjs', 'middleware.ts', 'app/layout.tsx'].forEach(f => {
  if (fs.existsSync(f)) { console.log('[OK] ' + f); ok++; } 
  else { console.log('[FAIL] ' + f); fail++; }
});
console.log('========================');
console.log('OK: ' + ok + ', FAIL: ' + fail);
