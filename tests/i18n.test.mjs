import fs from 'fs';
import path from 'path';
import assert from 'assert';

async function testI18n() {
  console.log('Testing i18n dictionaries...');
  const idPath = path.resolve('src/locales/id.json');
  const enPath = path.resolve('src/locales/en.json');

  assert(fs.existsSync(idPath), 'id.json must exist');
  assert(fs.existsSync(enPath), 'en.json must exist');

  const id = JSON.parse(fs.readFileSync(idPath, 'utf8'));
  const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));

  const requiredSections = ['nav', 'hero', 'story', 'menu', 'reservation', 'delivery', 'admin', 'footer'];

  for (const sec of requiredSections) {
    assert(id[sec], `id.json missing section: ${sec}`);
    assert(en[sec], `en.json missing section: ${sec}`);

    const idKeys = Object.keys(id[sec]).sort();
    const enKeys = Object.keys(en[sec]).sort();
    assert.deepStrictEqual(idKeys, enKeys, `Keys mismatch in section: ${sec}`);
  }

  console.log('✓ Both id.json and en.json are structurally identical and complete.');
  process.exit(0);
}

testI18n().catch((err) => {
  console.error('i18n test failed:', err.message);
  process.exit(1);
});
