import { describe, expect, it, vi } from 'vitest';
import { createLocks } from '../src/lib/locks';

describe('createLocks', () => {
  it('stays locked until every reason is released', () => {
    const change = vi.fn();
    const locks = createLocks(change);
    locks.lock('intro');
    locks.lock('menu');
    locks.unlock('intro');
    expect(change.mock.calls).toEqual([[true]]);
    locks.unlock('menu');
    expect(change.mock.calls).toEqual([[true], [false]]);
  });

  it('ignores repeated and unknown releases', () => {
    const change = vi.fn();
    const locks = createLocks(change);
    locks.unlock('menu');
    locks.lock('menu');
    locks.lock('menu');
    locks.unlock('menu');
    locks.unlock('menu');
    expect(change.mock.calls).toEqual([[true], [false]]);
  });
});
