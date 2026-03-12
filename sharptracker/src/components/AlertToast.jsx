import { SIGNAL_META, SIGNAL_TYPES } from '../utils/sharpDetector';

export default function AlertToast({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map(toast => {
        const meta = toast.meta || SIGNAL_META[SIGNAL_TYPES.NONE];

        return (
          <div
            key={toast.id}
            className="animate-slide-in rounded-lg p-4 shadow-xl border"
            style={{
              backgroundColor: '#111c2d',
              borderColor: meta.color + '44',
              boxShadow: `0 4px 24px ${meta.color}22`,
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{meta.emoji}</span>
                  <span className="font-semibold text-sm" style={{ color: meta.color }}>
                    {meta.label}
                  </span>
                </div>
                {toast.matchup && (
                  <div className="text-text-primary text-sm font-medium mb-1">{toast.matchup}</div>
                )}
                <div className="text-text-secondary text-xs">
                  {toast.signal?.description}
                </div>
              </div>
              <button
                onClick={() => onDismiss(toast.id)}
                className="text-text-muted hover:text-text-primary transition-colors text-lg leading-none"
              >
                ×
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
