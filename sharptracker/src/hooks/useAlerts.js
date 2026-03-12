import { useCallback, useState } from 'react';
import { SIGNAL_TYPES, SIGNAL_META } from '../utils/sharpDetector';
import { getTeamAbbrev } from '../utils/formatters';

export function useAlerts() {
  const [toasts, setToasts] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [notifPermission, setNotifPermission] = useState(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  const requestNotificationPermission = useCallback(async () => {
    if (!('Notification' in window)) return;
    const permission = await Notification.requestPermission();
    setNotifPermission(permission);
    return permission;
  }, []);

  const playSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.type = 'sine';
      gain.gain.value = 0.1;
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // audio context not available
    }
  }, [soundEnabled]);

  const showBrowserNotification = useCallback((signal) => {
    if (notifPermission !== 'granted') return;
    if (signal.type !== SIGNAL_TYPES.STRONG_SHARP && signal.type !== SIGNAL_TYPES.STEAM) return;

    try {
      const meta = SIGNAL_META[signal.type];
      const matchup = signal.homeTeam && signal.awayTeam
        ? `${getTeamAbbrev(signal.awayTeam)} @ ${getTeamAbbrev(signal.homeTeam)}`
        : '';

      new Notification(`${meta.emoji} ${meta.label}`, {
        body: `${matchup}\n${signal.description}`,
        icon: '/favicon.ico',
        tag: `signal_${signal.gameId}_${signal.type}`,
      });
    } catch {
      // notification blocked
    }
  }, [notifPermission]);

  const addToast = useCallback((signal) => {
    const meta = SIGNAL_META[signal.type] || SIGNAL_META[SIGNAL_TYPES.NONE];
    const matchup = signal.homeTeam && signal.awayTeam
      ? `${getTeamAbbrev(signal.awayTeam)} @ ${getTeamAbbrev(signal.homeTeam)}`
      : '';

    const toast = {
      id: `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      signal,
      meta,
      matchup,
      createdAt: Date.now(),
    };

    setToasts(prev => [...prev.slice(-4), toast]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toast.id));
    }, 6000);
  }, []);

  const dismissToast = useCallback((toastId) => {
    setToasts(prev => prev.filter(t => t.id !== toastId));
  }, []);

  const handleNewSignal = useCallback((signal) => {
    if (signal.type === SIGNAL_TYPES.NONE) return;

    addToast(signal);
    showBrowserNotification(signal);
    playSound();
  }, [addToast, showBrowserNotification, playSound]);

  return {
    toasts,
    soundEnabled,
    setSoundEnabled,
    notifPermission,
    requestNotificationPermission,
    handleNewSignal,
    dismissToast,
  };
}
