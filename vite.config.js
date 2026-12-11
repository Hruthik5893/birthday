import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const allowedOrigins = [
  /^https?:\/\/(?:(?:[^:]+\.)?localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/,
  ...(process.env.VITE_ALLOWED_ORIGINS
    ? process.env.VITE_ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
    : []),
];

const allowedHosts =
  process.env.VITE_ALLOWED_HOSTS === 'true'
    ? true
    : [
        'localhost',
        '127.0.0.1',
        '.localhost',
        ...(process.env.VITE_ALLOWED_HOSTS
          ? process.env.VITE_ALLOWED_HOSTS.split(',').map((host) => host.trim()).filter(Boolean)
          : []),
      ];

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/birthday/' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    allowedHosts,
    cors: {
      origin: allowedOrigins,
    },
  },
  preview: {
    allowedHosts,
    cors: {
      origin: allowedOrigins,
    },
  },
});
