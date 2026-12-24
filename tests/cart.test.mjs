import assert from 'assert';

// Standalone reducer/logic test representing CartContext behavior
function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingIndex = state.items.findIndex((i) => i.id === action.item.id);
      let newItems;
      if (existingIndex > -1) {
        newItems = [...state.items];
        newItems[existingIndex] = {
          ...newItems[existingIndex],
          quantity: newItems[existingIndex].quantity + (action.quantity || 1),
        };
      } else {
        newItems = [...state.items, { ...action.item, quantity: action.quantity || 1 }];
      }
      const subtotal = newItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
      const itemCount = newItems.reduce((acc, curr) => acc + curr.quantity, 0);
      return { items: newItems, subtotal, itemCount };
    }
    case 'UPDATE_QUANTITY': {
      let newItems;
      if (action.quantity <= 0) {
        newItems = state.items.filter((i) => i.id !== action.id);
      } else {
        newItems = state.items.map((i) => (i.id === action.id ? { ...i, quantity: action.quantity } : i));
      }
      const subtotal = newItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
      const itemCount = newItems.reduce((acc, curr) => acc + curr.quantity, 0);
      return { items: newItems, subtotal, itemCount };
    }
    case 'REMOVE_ITEM': {
      const newItems = state.items.filter((i) => i.id !== action.id);
      const subtotal = newItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
      const itemCount = newItems.reduce((acc, curr) => acc + curr.quantity, 0);
      return { items: newItems, subtotal, itemCount };
    }
    case 'CLEAR_CART':
      return { items: [], subtotal: 0, itemCount: 0 };
    default:
      return state;
  }
}

async function testCart() {
  console.log('Testing Cart State Operations...');

  let state = { items: [], subtotal: 0, itemCount: 0 };

  // 1. Add item
  state = cartReducer(state, {
    type: 'ADD_ITEM',
    item: { id: 1, name: 'Shoyu Ramen', price: 68000 },
    quantity: 2,
  });
  assert.strictEqual(state.itemCount, 2, 'Item count should be 2');
  assert.strictEqual(state.subtotal, 136000, 'Subtotal should be 136000');

  // 2. Add different item
  state = cartReducer(state, {
    type: 'ADD_ITEM',
    item: { id: 4, name: 'Salmon Roll', price: 78000 },
    quantity: 1,
  });
  assert.strictEqual(state.itemCount, 3, 'Item count should be 3');
  assert.strictEqual(state.subtotal, 214000, 'Subtotal should be 214000');

  // 3. Update quantity
  state = cartReducer(state, { type: 'UPDATE_QUANTITY', id: 1, quantity: 1 });
  assert.strictEqual(state.itemCount, 2, 'Item count should be 2 after decrement');
  assert.strictEqual(state.subtotal, 146000, 'Subtotal should be 68000 + 78000 = 146000');

  // 4. Remove item
  state = cartReducer(state, { type: 'REMOVE_ITEM', id: 4 });
  assert.strictEqual(state.itemCount, 1, 'Item count should be 1');
  assert.strictEqual(state.subtotal, 68000, 'Subtotal should be 68000');

  // 5. Clear cart
  state = cartReducer(state, { type: 'CLEAR_CART' });
  assert.strictEqual(state.itemCount, 0, 'Item count should be 0');
  assert.strictEqual(state.subtotal, 0, 'Subtotal should be 0');

  console.log('✓ Cart state and calculations verified successfully.');
  process.exit(0);
}

testCart().catch((err) => {
  console.error('Cart test failed:', err);
  process.exit(1);
});
