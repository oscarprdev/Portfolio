/** Scroll lock shared by several owners: held until every one of them has let go. */
export function createLocks(onChange: (locked: boolean) => void) {
  const held = new Set<string>();
  return {
    lock(reason: string) {
      const first = held.size === 0;
      held.add(reason);
      if (first) onChange(true);
    },
    unlock(reason: string) {
      if (held.delete(reason) && held.size === 0) onChange(false);
    },
  };
}
