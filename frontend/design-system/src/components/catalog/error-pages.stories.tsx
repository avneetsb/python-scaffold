import type { Meta, StoryObj } from "@storybook/react";

import { ErrorPages } from "./error-pages";

const meta = {
  title: "Catalog/Data/Error pages (404/500)",
  component: ErrorPages,
  tags: ["autodocs"],
} satisfies Meta<typeof ErrorPages>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
