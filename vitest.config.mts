import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    alias: { three: new URL('./vendor/three.module.min.js', import.meta.url).pathname },
  },
});
