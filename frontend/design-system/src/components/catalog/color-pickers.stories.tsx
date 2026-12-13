import { FIXTURE_HEX_SHORTHAND } from "../../tokens/colors";
import type { Meta, StoryObj } from "@storybook/react";

import { ColorPickers } from "../presets/color-pickers";

const meta = {
  title: "Catalog/Data/Color pickers",
  component: ColorPickers,
  tags: ["autodocs"],
} satisfies Meta<typeof ColorPickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Brand colour" },
};

export const Shorthand: Story = {
  args: { label: "Brand colour", initial: FIXTURE_HEX_SHORTHAND },
};

export const Light: Story = {
  args: { label: "Brand colour" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Brand colour" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
