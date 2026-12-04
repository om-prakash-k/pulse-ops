import type { HintProps } from './interface';
import * as Tooltip from '@radix-ui/react-tooltip';

export const Hint = ({ children, label }: HintProps) => {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          className="tooltip"
          sideOffset={8}
          collisionPadding={12}
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
};
