export type ItemKind = 'collectible' | 'hazard';

export interface ItemDefinition {
  id: string;
  name: string;
  kind: ItemKind;
  score: number;
  assetKey: string;
}

export const COLLECTIBLES: ItemDefinition[] = [
  { id: 'discount-ham', name: 'Discount Ham', kind: 'collectible', score: 100, assetKey: 'item-discount-ham' },
  { id: 'energy-drink', name: 'Suspicious Energy Drink', kind: 'collectible', score: 125, assetKey: 'item-energy-drink' },
  { id: 'cheese-wheel', name: 'Cheese Wheel', kind: 'collectible', score: 100, assetKey: 'item-cheese-wheel' },
  { id: 'floor-cookie', name: 'Floor Cookie', kind: 'collectible', score: 75, assetKey: 'item-floor-cookie' },
  { id: 'premium-banana', name: 'Premium Banana', kind: 'collectible', score: 100, assetKey: 'item-premium-banana' },
  { id: 'mystery-meat', name: 'Mystery Meat', kind: 'collectible', score: 150, assetKey: 'item-mystery-meat' },
  { id: 'frozen-pizza', name: 'Frozen Pizza', kind: 'collectible', score: 125, assetKey: 'item-frozen-pizza' },
  { id: 'chips', name: 'Bag of Chips', kind: 'collectible', score: 75, assetKey: 'item-chips' },
];

export const HAZARDS: ItemDefinition[] = [
  { id: 'wet-floor-sign', name: 'Wet Floor Sign', kind: 'hazard', score: 0, assetKey: 'item-wet-floor-sign' },
  { id: 'store-clerk', name: 'Angry Store Clerk', kind: 'hazard', score: 0, assetKey: 'item-store-clerk' },
  { id: 'shopping-cart', name: 'Loose Shopping Cart', kind: 'hazard', score: 0, assetKey: 'item-shopping-cart' },
  { id: 'mop-bucket', name: 'Mop Bucket', kind: 'hazard', score: 0, assetKey: 'item-mop-bucket' },
  { id: 'falling-cans', name: 'Falling Cans', kind: 'hazard', score: 0, assetKey: 'item-falling-cans' },
  { id: 'freezer-puddle', name: 'Broken Freezer Puddle', kind: 'hazard', score: 0, assetKey: 'item-freezer-puddle' },
];
