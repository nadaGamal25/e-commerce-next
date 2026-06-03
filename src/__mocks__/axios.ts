// __mocks__/axios.ts
// Jest automatically uses this mock when any file imports axios.
// This prevents real HTTP requests from firing during tests.

const axios :any = {
  create: jest.fn(() => axios),
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  patch: jest.fn(),
  delete: jest.fn(),
  interceptors: {
    request: { use: jest.fn(), eject: jest.fn() },
    response: { use: jest.fn(), eject: jest.fn() },
  },
  defaults: { headers: { common: {} } },
};

export default axios;