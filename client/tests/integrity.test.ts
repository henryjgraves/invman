// integrity.test.ts — runs in a separate file so vi.mock elsewhere doesn't interfere
import { describe, it, expect } from 'vitest';

const modules = [
    "../src/App",
    "../src/components/Banner",
    "../src/components/Button",
];

describe('conversion integrity', () => {
  it.each(modules)('%s exports a callable component', async (mod) => {
    const m = await import(/* @vite-ignore */ mod);
    expect(typeof m.default).toBe('function');
  });
});