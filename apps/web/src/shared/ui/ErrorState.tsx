import type { ErrorStateProps } from './interface';
import { CONSTANT } from './constant';
import { Button } from './Button';

export const ErrorState = ({ message, onRetry }: ErrorStateProps) => {
  return (
    <div className="panel-state">
      <p role="alert">{message}</p>
      <Button onClick={onRetry}>{CONSTANT.RETRY}</Button>
    </div>
  );
};
