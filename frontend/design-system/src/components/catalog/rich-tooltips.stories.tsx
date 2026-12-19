import type { Meta, StoryObj } from "@storybook/react";

import { RichTooltips } from "./rich-tooltips";

const meta = {
  title: "Catalog/Data/Rich tooltips",
  component: RichTooltips,
  tags: ["autodocs"],
} satisfies Meta<typeof RichTooltips>;

export default meta;

type Story = StoryObj<typeof meta>;

const THEME_ARGS = { title: "Retention", body: "How long records are kept before archiving." };

export const Default: Story = {};
export const Empty: Story = {
  args: { title: "", body: "" },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Definition unavailable." },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Light: Story = {
  args: THEME_ARGS,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: THEME_ARGS,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
