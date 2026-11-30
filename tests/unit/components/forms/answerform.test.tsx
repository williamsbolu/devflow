import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import AnswerForm from "@/components/forms/AnswerForm";
import { createAnswer } from "@/lib/actions/answer.action";
import { api } from "@/lib/api";

import { MockEditor, mockSession, mockToast, mockUseSession, resetAllMocks } from "@/tests/mocks";

const user = userEvent.setup();

jest.mock("@/components/editor", () => MockEditor);
jest.mock("@/lib/actions/answer.action", () => ({
  createAnswer: jest.fn()
}));
// Mock our api
jest.mock("@/lib/api", () => ({
  api: { ai: { getAnswer: jest.fn() } }
}));
// Mock variationa for the create action server action
const mockCreateAnswer = createAnswer as jest.MockedFunction<typeof createAnswer>;
const mockApiAiAnswer = api.ai.getAnswer as jest.MockedFunction<typeof api.ai.getAnswer>;

describe("AnswerForm Component", () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe("AI Generation", () => {
    it("should generate an AI answer for an authenticated user", async () => {
      // inside of a test whenever a useSession runs it returns this value.
      mockUseSession.mockReturnValue({
        data: mockSession,
        status: "authenticated",
        update: jest.fn()
      });

      mockApiAiAnswer.mockResolvedValue({
        success: true,
        data: "This is an AI-generated answer."
      });

      render(<AnswerForm questionId="123" questionTitle="Test Question" questionContent="Test Content" />);

      await user.click(screen.getByRole("button", { name: /Generate AI Answer/i }));

      expect(mockApiAiAnswer).toHaveBeenCalledWith("Test Question", "Test Content", "");
      expect(mockToast.success).toHaveBeenCalledWith("Success", {
        description: "AI generated answer has been generated"
      });
    });

    it("should not generate AI answer for unauthenticated user", async () => {
      mockUseSession.mockReturnValue({
        data: null,
        status: "unauthenticated",
        update: jest.fn()
      });

      render(<AnswerForm questionId="123" questionTitle="Test Question" questionContent="Test Content" />);

      await user.click(screen.getByRole("button", { name: /Generate AI Answer/i }));

      expect(mockToast.error).toHaveBeenCalledWith("Please log in", {
        description: "You need to be logged in to use this feature"
      });

      expect(mockApiAiAnswer).not.toHaveBeenCalled();
    });
  });

  describe("Submission", () => {
    it("should submit form successfully with valid data", async () => {
      mockCreateAnswer.mockResolvedValue({ success: true });

      render(<AnswerForm questionId="123" questionTitle="Test Question" questionContent="Test Content" />);

      // screen.find is an async method
      await user.type(await screen.findByTestId("mdx-editor"), "This is my answer to the question".repeat(5));

      await user.click(screen.getByRole("button", { name: /Post Answer/i }));

      expect(mockCreateAnswer).toHaveBeenCalledWith({
        content: "This is my answer to the question".repeat(5),
        questionId: "123"
      });

      expect(mockToast.success).toHaveBeenCalledWith("Success", {
        description: "Your answer has been posted successfully"
      });
    });

    it("should disable the submit button when form is submitting", async () => {
      mockUseSession.mockReturnValue({
        data: mockSession,
        status: "authenticated",
        update: jest.fn()
      });

      // Make sure our mock return a never resolving promise // earliar in the signin button test example, we resolved the button after 100 ms
      mockCreateAnswer.mockImplementation(() => new Promise(() => {}));
      mockApiAiAnswer.mockImplementation(() => new Promise(() => {}));

      render(<AnswerForm questionId="123" questionTitle="Test Question" questionContent="Test Content" />);

      await user.type(await screen.findByTestId("mdx-editor"), "This is my answer to the question".repeat(5));

      const generateBtn = await screen.findByRole("button", { name: /generate ai answer/i });
      await user.click(generateBtn);

      const submitBtn = screen.getByRole("button", { name: /post answer/i });
      await user.click(submitBtn);

      await waitFor(() => {
        expect(submitBtn).toBeDisabled();
        expect(screen.getByText(/posting/i)).toBeInTheDocument();

        expect(generateBtn).toBeDisabled();
        expect(screen.getByText(/Generating/i)).toBeInTheDocument();
      });
    });
  });
});
