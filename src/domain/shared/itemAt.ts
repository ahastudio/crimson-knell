export function itemAt<Item>(items: readonly Item[], index: number): Item {
  const item = items[index];
  if (item === undefined) {
    throw new Error(`목록에 ${String(index)}번 항목이 없다`);
  }
  return item;
}
