import type { Meta, StoryObj } from "@storybook/react";

import { ErrorPages } from "./error-pages";

const meta = {
  title: "Catalog/Components/Error pages (404/500)",
  component: ErrorPages,
  tags: ["autodocs"],
} satisfies Meta<typeof ErrorPages>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
