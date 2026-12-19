import type { Preview } from "@storybook/react";

import "../src/tokens/tokens.css";
import "../src/styles/base.css";

const preview: Preview = {
  parameters: {
    controls: { expanded: true },
    layout: "padded",
  },
};

export default preview;
