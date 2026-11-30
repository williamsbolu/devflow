import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import QuestionForm from "@/components/forms/QuestionForm";
import { MockEditor, mockEditorMethods, mockRouter, mockToast, resetAllMocks } from "@/tests/mocks";
import userEvent from "@testing-library/user-event";
import { createQuestion } from "@/lib/actions/question.action";

// mock the actual editor
jest.mock("@/components/editor", () => MockEditor);
// Since we use the create question server action in the question form, we have to mock it as well. because it runs some server side logic which is common for nextjs server actions. not supported on jest js dom enviroment
jest.mock("@/lib/actions/question.action", () => ({
  createQuestion: jest.fn()
}));

const mockCreateQuestion = createQuestion as jest.MockedFunction<typeof createQuestion>; // typed one
// const mockCreateQuestion = createQuestion as jest.Mock;

const user = userEvent.setup(); // Note: userEvent is an asynchronous method

describe("QuestionForm Component", () => {
  beforeEach(() => {
    resetAllMocks();
    mockCreateQuestion.mockClear();
  });

  describe("Rendering", () => {
    it("should render all form fields", async () => {
      render(<QuestionForm />);

      expect(screen.getByLabelText(/Question Title/i)).toBeInTheDocument();
      expect(await screen.findByLabelText(/Detailed explanation of your problem/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Add tags/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Ask a Question/i })).toBeInTheDocument();
    });
  });

  describe("Validation", () => {
    it("should show validation errors when form is submitted empty", async () => {
      render(<QuestionForm />);
      const submitBtn = screen.getByRole("button", {
        name: /ask a question/i
      });

      await user.click(submitBtn);

      expect(await screen.findByText(/title must be at least 5 characters/i)).toBeInTheDocument();
      expect(await screen.findByText(/minimum of 100 characters/i)).toBeInTheDocument();
      expect(await screen.findByText(/add at least one tag/i)).toBeInTheDocument();
    });
  });

  describe("Submission", () => {
    it("should submit form successfully with valid data", async () => {
      mockCreateQuestion.mockResolvedValue({
        success: true,
        data: {
          _id: "123",
          title: "",
          content: "",
          tags: [],
          author: {
            _id: "",
            name: "",
            image: ""
          },
          createdAt: new Date(),
          upvotes: 0,
          downvotes: 0,
          answers: 0,
          views: 0
        }
      }); // we're expecting this as the createQuestion server action when the form is submitted.

      render(<QuestionForm />);

      // fill title
      await user.type(screen.getByLabelText(/Question Title/i), "Unit Testing Title");

      // fill content
      const editorTextArea = await screen.findByTestId("mdx-editor");
      const content =
        "lorem ipsum dolor sit amet consectetur adipiscing elit commodo duis qui id et reprehenderit quis omnis quis animi iusto non quo qui nisi commodo quod qui reprehenderit lorem provident dolore omnis tempor dolores cum officia magna magna facilis cum et quidem autem veniam est in dolore fugiat sunt aliqua culpa animi minim commodo quidem assumenda et ullamco nobis non officia consectetur facilis quibusdam est non dolorem quidem facilis nostrud pariatur omnis ducimus tempor quos sint reprehenderit ut aut id qui ad commodo dolor dolor accusamus provident ex ipsum et eiusmod deserunt esse atque iusto molestias nihil ut qui ut cillum irure est excepteur magna commodo";
      fireEvent.change(editorTextArea, { target: { value: content } });

      // Add tag
      const tagInput = screen.getByPlaceholderText(/add tags/i);
      fireEvent.change(tagInput, { target: { value: "react" } });
      fireEvent.keyDown(tagInput, { key: "Enter" });

      const submitBtn = screen.getByRole("button", { name: /ask a question/i });
      fireEvent.click(submitBtn);

      // waitFor provided to us by jest and its used to pause the test until something happens asynchronously, like a network call resolving or the ui updating e.g (toast message show up, page redirect).. for this current test we have we waitFor will keep trying the expectations until they pass or until timeout. once all expectation inside succeed the test continue and even if they dont withing the timeout the test fail

      await waitFor(() => {
        expect(createQuestion).toHaveBeenCalledWith({
          title: "Unit Testing Title",
          content,
          tags: ["react"]
        });

        expect(mockToast.success).toHaveBeenCalledWith("Success", {
          description: "Question created successfully"
        });

        expect(mockRouter.push).toHaveBeenCalledWith("/questions/123");
      });
    });

    it("shows error toast on submission failure", async () => {
      // Mock a failed API response
      mockCreateQuestion.mockResolvedValue({
        success: false,
        status: 400,
        error: { message: "Something went wrong" }
      });

      // Render the form
      render(<QuestionForm />);

      // Fill out the form
      await user.type(screen.getByLabelText(/question title/i), "My question");
      await user.type(
        screen.getByLabelText(/detailed explanation/i),
        "This is a testing explanation of my problem. ".repeat(3) // ~120 characters
      );
      const tagInput = screen.getByPlaceholderText(/add tags/i);
      await user.type(tagInput, "javascript");
      await user.keyboard("[Enter]");

      // Submit the form
      const submitBtn = screen.getByRole("button", { name: /ask a question/i });
      await user.click(submitBtn);

      // Assert that error toast is displayed
      await waitFor(() => {
        expect(mockToast.error).toHaveBeenCalledWith("Error 400", {
          description: "Something went wrong"
        });
      });
    });
  });
});
