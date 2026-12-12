import type { Meta, StoryObj } from "@storybook/react";

import { ScrollAreasViewports } from "./scroll-areas-viewports";

const meta = {
  title: "Catalog/Data/Scroll areas/Viewports",
  component: ScrollAreasViewports,
  tags: ["autodocs"],
} satisfies Meta<typeof ScrollAreasViewports>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { height: 160, rows: 12 },
};

export const Empty: Story = {
  args: { rows: 0 },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  args: { height: 160, rows: 12 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { height: 160, rows: 12 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
