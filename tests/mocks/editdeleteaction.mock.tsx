const MockEditDeleteActionMock = ({ type }: { type: string; itemId: string }) => {
  return (
    <div>
      <button>edit {type}</button>
      <button>delete {type}</button>
    </div>
  );
};

export { MockEditDeleteActionMock };
