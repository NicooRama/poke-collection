import type {Meta, StoryObj} from '@storybook/react';
import { WithTooltip } from './WithTooltip';

const meta: any = {
    title: 'WithTooltip',
    component: WithTooltip,
    tags: ['autodocs'],
} satisfies Meta<typeof WithTooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
    args: {
    },
};
