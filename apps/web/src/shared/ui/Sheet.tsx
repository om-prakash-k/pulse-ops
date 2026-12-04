import type { SheetProps } from './interface';
import { CONSTANT } from './constant';
import { Button } from './Button';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

export const Sheet = ({
  trigger,
  title,
  description,
  children,
  variant = 'detail',
}: SheetProps) => {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay" />
        <Dialog.Content className={`sheet sheet--${variant}`}>
          <div className="sheet-header">
            <div>
              <Dialog.Title>{title}</Dialog.Title>
              <Dialog.Description>{description}</Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <Button aria-label={CONSTANT.CLOSE_PANEL}>
                <X size={18} />
              </Button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
