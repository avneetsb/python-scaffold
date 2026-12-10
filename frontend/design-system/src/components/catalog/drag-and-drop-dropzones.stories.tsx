import type { Meta, StoryObj } from "@storybook/react";

import { DragAndDropDropzones } from "./drag-and-drop-dropzones";

const meta = {
  title: "Catalog/Components/Drag-and-drop dropzones",
  component: DragAndDropDropzones,
  tags: ["autodocs"],
} satisfies Meta<typeof DragAndDropDropzones>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
