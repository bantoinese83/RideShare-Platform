'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
const vitest_1 = require('vitest');
const supertest_1 = __importDefault(require('supertest'));
const express_1 = __importDefault(require('express'));
const app = (0, express_1.default)();
app.get('/health', (req, res) => res.json({ status: 'user-service is healthy' }));
(0, vitest_1.describe)('User Service Health', () => {
  (0, vitest_1.it)('should return 200 and healthy status', async () => {
    const response = await (0, supertest_1.default)(app).get('/health');
    (0, vitest_1.expect)(response.status).toBe(200);
    (0, vitest_1.expect)(response.body.status).toBe('user-service is healthy');
  });
});
