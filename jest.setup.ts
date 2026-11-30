// A onetime setup space for our entire test enviroment
// this file acts as an interceptor, telling jest that whenever any component import from this modules, give them our mock versions instead of real ones and this happens globally and automatically

import "@testing-library/jest-dom";
import { mockToast, mockUseRouter, mockUseSession } from "@/tests/mocks";

jest.mock("next/navigation", () => ({ useRouter: mockUseRouter }));
jest.mock("sonner", () => ({ toast: mockToast }));
jest.mock("next-auth/react", () => ({ useSession: mockUseSession }));

// We needed to mock the useRouter hook from next navigation here, because its used across files and components and if we start writing test for those components, we'd have to mock/repeat it in every test file. so instead we define it here in our global jest setup so it available across all test files.
