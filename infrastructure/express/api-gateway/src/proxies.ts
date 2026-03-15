import { createProxyMiddleware } from 'http-proxy-middleware';

export const authProxy   = createProxyMiddleware({ target: 'http://localhost:3001', changeOrigin: true });
export const userProxy   = createProxyMiddleware({ target: 'http://localhost:3002', changeOrigin: true });
export const todoProxy   = createProxyMiddleware({ target: 'http://localhost:3003', changeOrigin: true });
export const uploadProxy = createProxyMiddleware({ target: 'http://localhost:3004', changeOrigin: true });
