//  This mock sesion represents what a real authenticated user would look like
const mockSession = {
  user: {
    id: "mock-user-123",
    name: "Test User",
    email: "test@example.com",
    image: "https://example.com/avatar.jpg"
  },
  expires: new Date(Date.now() + 24 + 60 + 60 * 1000).toISOString()
};

// Next we create mock functions for all the nextauth hooks and utilities that our components might use.
const mockAuth = jest.fn();
const mockSignIn = jest.fn();
const mockSignOut = jest.fn();

const mockHandlers = {
  GET: jest.fn(),
  POST: jest.fn()
};

type MockUseSessionReturn = {
  data: typeof mockSession | null;
  status: "authenticated" | "unauthenticated" | "loading";
  update: jest.Mock;
};

const mockUseSession: jest.Mock<MockUseSessionReturn, []> = jest.fn(() => ({
  data: mockSession,
  status: "authenticated",
  update: jest.fn()
}));

const mockGetSession = jest.fn();
const mockGetServerSession = jest.fn();
const mockSignInReact = jest.fn();
const mockSignOutReact = jest.fn();

const mockGithub = jest.fn();
const mockGoogle = jest.fn();
const mockCredentials = jest.fn();

export {
  mockAuth,
  mockSignIn,
  mockSignOut,
  mockHandlers,
  mockUseSession,
  mockGetSession,
  mockGetServerSession,
  mockSignInReact,
  mockSignOutReact,
  mockSession,
  mockGithub,
  mockGoogle,
  mockCredentials
};
