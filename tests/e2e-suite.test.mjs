import assert from 'assert';
import { spawn } from 'child_process';

function runScript(scriptPath) {
  return new Promise((resolve, reject) => {
    const proc = spawn('node', [scriptPath], { stdio: 'inherit' });
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Script ${scriptPath} exited with code ${code}`));
    });
  });
}

async function runAllTests() {
  console.log('Running Full Test Suite...');
  
  console.log('\n--- 1. Database Connection & Schema Test ---');
  await runScript('tests/db-connection.test.mjs');

  console.log('\n--- 2. i18n Dictionaries Completeness Test ---');
  await runScript('tests/i18n.test.mjs');

  console.log('\n--- 3. Homepage Business Logic Test ---');
  await runScript('tests/homepage.test.mjs');

  console.log('\n--- 4. Cart State & Calculations Test ---');
  await runScript('tests/cart.test.mjs');

  console.log('\n--- 5. Reservation Flow & WhatsApp URL Test ---');
  await runScript('tests/reservation-flow.test.mjs');

  console.log('\n--- 6. Delivery Checkout & Status Machine Test ---');
  await runScript('tests/delivery-checkout.test.mjs');

  console.log('\n--- 7. Admin Flow & DB Updates Test ---');
  await runScript('tests/admin.test.mjs');

  console.log('\n--- 8. Complete System E2E Verification ---');
  await runScript('scripts/verify-all.mjs');

  console.log('\n=========================================');
  console.log('✅ ALL 8 TEST SUITES COMPLETED WITH SUCCESS!');
  console.log('=========================================\n');
  process.exit(0);
}

runAllTests().catch((err) => {
  console.error('Test Suite Failed:', err);
  process.exit(1);
});
