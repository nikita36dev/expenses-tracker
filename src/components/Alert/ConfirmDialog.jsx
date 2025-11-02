import { AlertModal } from './AlertModal';

export const ConfirmDialog = ({
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning'
}) => {
  return (
    <AlertModal
      type={type}
      title={title}
      message={message}
      onClose={onCancel}
      actions={[
        { label: cancelText, variant: 'secondary', onClick: onCancel },
        { label: confirmText, variant: 'danger', onClick: onConfirm }
      ]}
    />
  );
};
