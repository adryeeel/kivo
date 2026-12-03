export function upsert<T extends { id: string }>(items: T[], item: T, addAtEnd = false) {
    const index = items.findIndex(({ id }) => id === item.id);
    if (index !== -1) return items.with(index, item);
    return addAtEnd ? [...items, item] : [item, ...items];
}
