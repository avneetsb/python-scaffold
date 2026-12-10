import type { Meta, StoryObj } from "@storybook/react";

import { FileUploaders } from "./file-uploaders";

const meta = {
  title: "Catalog/Components/File uploaders",
  component: FileUploaders,
  tags: ["autodocs"],
} satisfies Meta<typeof FileUploaders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
