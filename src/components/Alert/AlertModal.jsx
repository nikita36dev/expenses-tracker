import { X } from 'lucide-react';
import './alert.css';

export const AlertModal = ({
  type = 'info',
  title,
  message,
  onClose,
  actions = []
}) => {
  return (
    <div className="alert-overlay" onClick={onClose}>
      <div className="alert-modal" onClick={e => e.stopPropagation()}>
        <div className="alert-header">
          <h3 className={`alert-title alert-${type}`}>{title}</h3>
          <button className="btn-icon-small" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="alert-body">
          <p>{message}</p>
        </div>

        <div className="alert-footer flex gap-2">
          {actions.length > 0 ? (
            actions.map((action, idx) => (
              <button
                key={idx}
                className={`btn-${action.variant || 'secondary'}`}
                onClick={() => {
                  action.onClick?.();
                  onClose();
                }}
              >
                {action.label}
              </button>
            ))
          ) : (
            <button className="btn-primary" onClick={onClose}>
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
