// CLI: npm run check -- <token address>
import { checkToken } from '../lib/check.js';
const ICON = { green: '🟢', yellow: '🟡', red: '🔴' };
for (const a of process.argv.slice(2)) {
  try {
    const r = await checkToken(a);
    console.log(`\n${ICON[r.verdict.level]} ${r.name} (${r.symbol}) · ${r.verdict.text.tr}`);
    for (const i of r.indicators) console.log(`  ${ICON[i.level]} ${i.title.tr}: ${i.text.tr}`);
  } catch (e) { console.log(`\n⚠️ ${a}: ${e.message}`); }
}
