import assert from 'assert';

export function calculateDeliveryFee(zone) {
  switch (zone) {
    case 'zone1':
      return 10000;
    case 'zone2':
      return 18000;
    case 'zone3':
      return 25000;
    default:
      return 10000;
  }
}

export function calculateTotalOrder(subtotal, zone) {
  return subtotal + calculateDeliveryFee(zone);
}

const ORDER_STEPS = ['received', 'preparing', 'on_delivery', 'delivered'];

export function getStepIndex(status) {
  return ORDER_STEPS.indexOf(status);
}

async function testDeliveryCheckoutLogic() {
  console.log('Testing Delivery & Checkout Calculation Logic...');

  // Test Zone Fee Mapping
  assert.strictEqual(calculateDeliveryFee('zone1'), 10000, 'Zone 1 should be 10000');
  assert.strictEqual(calculateDeliveryFee('zone2'), 18000, 'Zone 2 should be 18000');
  assert.strictEqual(calculateDeliveryFee('zone3'), 25000, 'Zone 3 should be 25000');
  console.log('✓ Zone fee calculation verified');

  // Test Total Calculation
  const subtotal = 146000;
  assert.strictEqual(calculateTotalOrder(subtotal, 'zone1'), 156000, 'Subtotal + Zone 1');
  assert.strictEqual(calculateTotalOrder(subtotal, 'zone2'), 164000, 'Subtotal + Zone 2');
  assert.strictEqual(calculateTotalOrder(subtotal, 'zone3'), 171000, 'Subtotal + Zone 3');
  console.log('✓ Total order amount with delivery verified');

  // Test Status Stepper progression
  assert.strictEqual(getStepIndex('received'), 0, 'Step received is index 0');
  assert.strictEqual(getStepIndex('preparing'), 1, 'Step preparing is index 1');
  assert.strictEqual(getStepIndex('on_delivery'), 2, 'Step on_delivery is index 2');
  assert.strictEqual(getStepIndex('delivered'), 3, 'Step delivered is index 3');
  console.log('✓ Order status progression indexes verified');

  console.log('ALL DELIVERY CHECKOUT TESTS PASSED.');
  process.exit(0);
}

testDeliveryCheckoutLogic().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
