// Here we reuse other mock smaller mock components

import { MockedImage } from "./image.mock";

const MockMetric = ({
  imgUrl,
  alt,
  value,
  title,
  textStyles
}: {
  imgUrl: string;
  alt: string;
  value: string;
  title: string;
  textStyles: string;
}) => {
  return (
    <div data-testid="metric" className={textStyles}>
      <MockedImage alt={alt} src={imgUrl} />
      {value} {title}
    </div>
  );
};

export { MockMetric };
