export const premiumCrops = [
  { id: "sunflower", name: "Sunflower", color: 0xffb527, price: 30, seconds: 75, seedCost: 20 },
  { id: "blueberry", name: "Blueberry", color: 0x6865de, price: 40, seconds: 90, seedCost: 35 },
];

export const stock = [
  ...premiumCrops.map(crop => ({
    id: crop.id, name: crop.name + " seeds", price: crop.seedCost, garden: true,
    info: "Plant as often as you like on Bloom Isle. Grows in " + crop.seconds + "s. Sells for " + crop.price + " coins.",
  })),
  { id: "beds", name: "Two extra beds", price: 50, garden: true, info: "Expand Bloom Isle from four beds to six. Look on either side of the garden." },
  { id: "pin", name: "Daisy pin", price: 5, field: "accessory", label: "Daisy" },
  { id: "dress", name: "Starlight dress", price: 15, field: "dress", label: "Starlight", value: 0x464094 },
  { id: "cap", name: "Mushroom hat", price: 20, field: "hat", label: "Cap" },
  { id: "stars", name: "Star lights", price: 25 },
];

export function buyItem(garden, id, persist) {
  const item = stock.find(entry => entry.id === id);
  if (!item || garden.owned.includes(id) || garden.coins < item.price) return false;
  const coins = garden.coins - item.price;
  const owned = [...garden.owned, id];
  if (!persist({ ...garden, coins, owned })) return false;
  garden.coins = coins;
  garden.owned = owned;
  return true;
}
