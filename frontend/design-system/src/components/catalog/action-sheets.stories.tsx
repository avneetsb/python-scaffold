import type { Meta, StoryObj } from "@storybook/react";

import { ActionSheets } from "./action-sheets";

const meta = {
  title: "Catalog/Data/Action sheets",
  component: ActionSheets,
  tags: ["autodocs"],
} satisfies Meta<typeof ActionSheets>;

export default meta;

type Story = StoryObj<typeof meta>;

const THEME_ARGS = { title: "Share", actions: ["Copy link", "Email", "Message"] };

export const Default: Story = {};
export const Empty: Story = {
  args: { actions: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Actions unavailable." },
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
