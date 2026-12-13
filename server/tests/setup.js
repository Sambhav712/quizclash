process.env.NODE_ENV = 'test';
process.env.PORT = '5001';
process.env.API_BASE_PATH = '/api/v1';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/quizclash-test';
process.env.JWT_ACCESS_SECRET = 'test-only-access-secret-value-at-least-32-chars';
process.env.JWT_ACCESS_EXPIRES_IN = '15m';
process.env.JWT_ISSUER = 'quizclash-test-api';
process.env.JWT_AUDIENCE = 'quizclash-test-client';
process.env.REFRESH_TOKEN_TTL_DAYS = '7';
process.env.COOKIE_SECURE = 'false';
process.env.COOKIE_SAMESITE = 'lax';

