import type { Meta, StoryObj } from "@storybook/react";

import { Breadcrumbs } from "./breadcrumbs";

const meta = {
  title: "Catalog/Data/Breadcrumbs",
  component: Breadcrumbs,
  tags: ["autodocs"],
} satisfies Meta<typeof Breadcrumbs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
