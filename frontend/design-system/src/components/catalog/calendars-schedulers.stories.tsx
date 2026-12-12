import type { Meta, StoryObj } from "@storybook/react";

import { CalendarsSchedulers } from "./calendars-schedulers";

const meta = {
  title: "Catalog/Data/Calendars/Schedulers",
  component: CalendarsSchedulers,
  tags: ["autodocs"],
} satisfies Meta<typeof CalendarsSchedulers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
