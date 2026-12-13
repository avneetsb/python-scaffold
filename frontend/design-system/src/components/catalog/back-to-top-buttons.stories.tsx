import type { Meta, StoryObj } from "@storybook/react";

import { BackToTopButtons } from "./back-to-top-buttons";

const meta = {
  title: "Catalog/Data/Back to top buttons",
  component: BackToTopButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof BackToTopButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { scrollY: 800, threshold: 300 },
};

export const Hidden: Story = {
  args: { scrollY: 0, threshold: 300 },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
