import AuthForm from "@/components/forms/AuthForm";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignInSchema, SignUpSchema } from "@/lib/validations";
import { mockRouter, mockToast, resetAllMocks } from "@/tests/mocks";
import { beforeEach } from "node:test";

const user = userEvent.setup(); // Note: userEvent is an asynchronous method

describe("AuthForm Component", () => {
  // beforeEach block runs before every single test in a suite, giving us a clean slate each time. most commonly used for preparing a consistent test enviroment. e.g rendering a component, resetting mocks functions, clearing input fields or setting up data so each test start first and dosent affect the other.
  beforeEach(() => {
    resetAllMocks();
  });

  describe("Sign In Form", () => {
    describe("Rendering", () => {
      it("should display all required fields", () => {
        const onSubmit = jest.fn();

        render(
          <AuthForm
            formType="SIGN_IN"
            schema={SignInSchema}
            onSubmit={onSubmit}
            defaultValues={{ email: "", password: "" }}
          />
        );

        // Query the field using the label text.
        expect(screen.getByLabelText("Email Address")).toBeInTheDocument();
        expect(screen.getByLabelText("Password")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Sign In" })).toBeInTheDocument();
        expect(screen.getByText("Don't have an account?"));
      });
    });

    describe("Form Validation", () => {
      it("should show validation error for invalid email", async () => {
        const onSubmit = jest.fn();

        render(
          <AuthForm
            formType="SIGN_IN"
            schema={SignInSchema}
            onSubmit={onSubmit}
            defaultValues={{ email: "", password: "" }}
          />
        );

        const emailInput = screen.getByLabelText("Email Address");
        const passwordInput = screen.getByLabelText("Password");
        const submitButton = screen.getByRole("button", { name: "Sign In" });

        await user.type(emailInput, "test@invalid");
        await user.type(passwordInput, "123123123");
        await user.click(submitButton);

        expect(screen.getByText("Please provide a valid email address.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
      });

      it("should show validation error for short password", async () => {
        const onSubmit = jest.fn();

        render(
          <AuthForm
            formType="SIGN_IN"
            schema={SignInSchema}
            onSubmit={onSubmit}
            defaultValues={{ email: "", password: "" }}
          />
        );

        const emailInput = screen.getByLabelText("Email Address");
        const passwordInput = screen.getByLabelText("Password");
        const submitButton = screen.getByRole("button", { name: "Sign In" });

        await user.type(emailInput, "test@gmail.com");
        await user.type(passwordInput, "12312");
        await user.click(submitButton);

        expect(screen.getByText("Password must be at least 6 characters long.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
      });
    });

    describe("Submission", () => {
      it("should call onSubmit with valid data and proper loading state", async () => {
        // const onSubmit = jest.fn().mockResolvedValue({ success: true })
        const onSubmit = jest
          .fn()
          .mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve({ success: true }), 100))); // mockImplementation Lets us replace the mocks behaviour with our own custom function

        render(
          <AuthForm
            formType="SIGN_IN"
            schema={SignInSchema}
            onSubmit={onSubmit}
            defaultValues={{ email: "", password: "" }}
          />
        );

        const emailInput = screen.getByLabelText("Email Address");
        const passwordInput = screen.getByLabelText("Password");
        const submitButton = screen.getByRole("button", { name: "Sign In" });

        await user.type(emailInput, "test@invalid.com");
        await user.type(passwordInput, "123123123");
        await user.click(submitButton);

        expect(screen.getByText("Signin In...")).toBeInTheDocument();
        expect(onSubmit).toHaveBeenCalledWith({ email: "test@invalid.com", password: "123123123" });
      });
    });

    describe("Success Handling", () => {
      it("should show success toast and redirect to home", async () => {
        const onSubmit = jest.fn().mockResolvedValue({ success: true });

        render(
          <AuthForm
            formType="SIGN_IN"
            schema={SignInSchema}
            onSubmit={onSubmit}
            defaultValues={{ email: "", password: "" }}
          />
        );

        const emailInput = screen.getByLabelText("Email Address");
        const passwordInput = screen.getByLabelText("Password");
        const submitButton = screen.getByRole("button", { name: "Sign In" });

        await user.type(emailInput, "test@invalid.com");
        await user.type(passwordInput, "123123123");
        await user.click(submitButton);

        expect(mockToast.success).toHaveBeenCalledWith("Success", {
          description: "Signed in successfully"
        });
        expect(mockRouter.push).toHaveBeenCalledWith("/");
      });
    });

    describe("Failure Handling ", () => {
      it("should show failure toast", async () => {
        const onSubmit = jest
          .fn()
          .mockResolvedValue({ success: false, status: 404, error: { message: "Account not found" } });

        render(
          <AuthForm
            formType="SIGN_IN"
            schema={SignInSchema}
            onSubmit={onSubmit}
            defaultValues={{ email: "", password: "" }}
          />
        );

        const emailInput = screen.getByLabelText("Email Address");
        const passwordInput = screen.getByLabelText("Password");
        const submitButton = screen.getByRole("button", { name: "Sign In" });

        await user.type(emailInput, "test@invalid.com");
        await user.type(passwordInput, "123123123");
        await user.click(submitButton);

        expect(mockToast.error).toHaveBeenCalledWith("Error 404", {
          description: "Account not found"
        });
        expect(mockRouter.push).not.toHaveBeenCalled();
      });
    });
  });

  describe("Sign Up Form", () => {
    describe("Rendering", () => {
      it("should display all required fields", () => {
        const onSubmit = jest.fn();

        render(
          <AuthForm
            formType="SIGN_UP"
            schema={SignUpSchema}
            onSubmit={onSubmit}
            defaultValues={{ username: "", name: "", email: "", password: "" }}
          />
        );

        // Query the field using the label text.
        expect(screen.getByLabelText("Username")).toBeInTheDocument();
        expect(screen.getByLabelText("Name")).toBeInTheDocument();
        expect(screen.getByLabelText("Email Address")).toBeInTheDocument();
        expect(screen.getByLabelText("Password")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Sign Up" })).toBeInTheDocument();
        expect(screen.getByText("Already have an account?"));
      });
    });

    describe("Form Validation", () => {
      it("should show validation errors for form input", async () => {
        const onSubmit = jest.fn();

        render(
          <AuthForm
            formType="SIGN_UP"
            schema={SignUpSchema}
            defaultValues={{ name: "", username: "", email: "", password: "" }}
            onSubmit={onSubmit}
          />
        );

        const usernameInput = screen.getByLabelText("Username");
        const nameInput = screen.getByLabelText("Name");
        const emailInput = screen.getByLabelText("Email Address");
        const passwordInput = screen.getByLabelText("Password");
        const submitButton = screen.getByRole("button", { name: "Sign Up" });

        // invalid data
        await user.type(usernameInput, "@johndoe");
        await user.type(nameInput, "John Doe");
        await user.type(emailInput, "test@invalid");
        await user.type(passwordInput, "123");
        await user.click(submitButton);

        expect(screen.getByText("Username can only contain letters, numbers, and underscores.")).toBeInTheDocument();
        expect(screen.getByText("Please provide a valid email address.")).toBeInTheDocument();
        expect(screen.getByText("Password must be at least 6 characters long.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();

        // required fields
        await user.clear(usernameInput);
        await user.clear(nameInput);
        await user.clear(emailInput);
        await user.clear(passwordInput);

        expect(screen.getByText("Username must be at least 3 characters long.")).toBeInTheDocument();
        expect(screen.getByText("Name is required.")).toBeInTheDocument();
        expect(screen.getByText("Username must be at least 3 characters long.")).toBeInTheDocument();
        expect(screen.getByText("Password must be at least 6 characters long.")).toBeInTheDocument();
      });

      it("should show validation error for invalid email", async () => {
        const onSubmit = jest.fn();

        render(
          <AuthForm
            formType="SIGN_UP"
            schema={SignUpSchema}
            onSubmit={onSubmit}
            defaultValues={{ username: "", name: "", email: "", password: "" }}
          />
        );

        const usernameInput = screen.getByLabelText("Username");
        const nameInput = screen.getByLabelText("Name");
        const emailInput = screen.getByLabelText("Email Address");
        const passwordInput = screen.getByLabelText("Password");
        const submitButton = screen.getByRole("button", { name: "Sign Up" });

        await user.type(usernameInput, "willy_dev");
        await user.type(nameInput, "willy");
        await user.type(emailInput, "test@invalid");
        await user.type(passwordInput, "123123123");
        await user.click(submitButton);

        expect(screen.getByText("Please provide a valid email address.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
      });

      it("should show validation error for short password", async () => {
        const onSubmit = jest.fn();

        render(
          <AuthForm
            formType="SIGN_UP"
            schema={SignUpSchema}
            onSubmit={onSubmit}
            defaultValues={{ username: "", name: "", email: "", password: "" }}
          />
        );

        const usernameInput = screen.getByLabelText("Username");
        const nameInput = screen.getByLabelText("Name");
        const emailInput = screen.getByLabelText("Email Address");
        const passwordInput = screen.getByLabelText("Password");
        const submitButton = screen.getByRole("button", { name: "Sign Up" });

        await user.type(usernameInput, "willy_dev");
        await user.type(nameInput, "willy");
        await user.type(emailInput, "test@gmail.com");
        await user.type(passwordInput, "12312");
        await user.click(submitButton);

        expect(screen.getByText("Password must be at least 6 characters long.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
      });

      it("should show validation error weak password", async () => {
        const onSubmit = jest.fn();

        render(
          <AuthForm
            formType="SIGN_UP"
            schema={SignUpSchema}
            defaultValues={{ name: "", username: "", email: "", password: "" }}
            onSubmit={onSubmit}
          />
        );

        const usernameInput = screen.getByLabelText("Username");
        const nameInput = screen.getByLabelText("Name");
        const emailInput = screen.getByLabelText("Email Address");
        const passwordInput = screen.getByLabelText("Password");
        const submitButton = screen.getByRole("button", { name: "Sign Up" });

        // Case 1: password without uppercase letters
        await user.type(usernameInput, "johndoe");
        await user.type(nameInput, "John Doe");
        await user.type(emailInput, "johndoe@gmail.com");
        await user.type(passwordInput, "123456");
        await user.click(submitButton);
        expect(screen.getByText("Password must contain at least one uppercase letter.")).toBeInTheDocument();

        // Case 2: password without lowercase letters
        await user.clear(passwordInput);
        await user.type(passwordInput, "123456P");
        expect(screen.getByText("Password must contain at least one lowercase letter."));

        // Case 3: password without special characters
        await user.clear(passwordInput);
        await user.type(passwordInput, "123456Ps");
        expect(screen.getByText("Password must contain at least one special character."));
      });
    });
  });
});

// Server action functions cannot run directly in a js dom testing enviroment. You have to mock them.
// The best way to select something in the testing library is by using what users see.
