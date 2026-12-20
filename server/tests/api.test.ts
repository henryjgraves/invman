import { test, expect, vi, describe, it, beforeEach } from 'vitest';

vi.mock('@/prisma', () => ({
  default: {
    user: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
    item: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
  },
}));

import api from '@/api';

describe('databse connection', () => {
  beforeEach(() => vi.clearAllMocks());
  it('fails healthcheck without database', async () => {
    const result = await api.healthCheck();
    expect(result).toBe(false);
  });
});

describe('user endpoints', () => {
  beforeEach(() => vi.clearAllMocks());

  it('ceates a user', async () => {});
});
