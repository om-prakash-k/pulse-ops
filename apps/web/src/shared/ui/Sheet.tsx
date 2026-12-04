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
  icon,
  variant = 'detail',
  onCloseAutoFocus,
}: SheetProps) => {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay" />
        <Dialog.Content
          className={`sheet sheet--${variant}`}
          {...(onCloseAutoFocus && { onCloseAutoFocus })}
        >
          <div className="sheet-header">
            {icon}
            <div className="sheet-heading">
              <Dialog.Title>{title}</Dialog.Title>
              <Dialog.Description>{description}</Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <Button className="sheet-close" aria-label={CONSTANT.CLOSE_PANEL}>
                <X size={18} />
              </Button>
            </Dialog.Close>
          </div>
          <div className="sheet-body">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
