export * from "./router.mock";
export * from "./toast.mock";
export * from "./editor.mock";
export * from "./nextauth.mock";
export * from "./editdeleteaction.mock";
export * from "./image.mock";
export * from "./metric.mock";
export * from "./link.mock";

// reusable reset all mock function
// Why do we have this functions that clears all mocks ? jest mock functions have memories, they remember every call ever made to them. and without resetting it causes something known as "TEST POLLUTION". so it prevents it
export const resetAllMocks = () => {
  jest.clearAllMocks();
};
