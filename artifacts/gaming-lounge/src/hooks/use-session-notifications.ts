import { useEffect, useRef, useCallback } from "react";
import { useListSessions, getListSessionsQueryKey } from "@workspace/api-client-react";
import { toast } from "sonner";

type NotificationLevel = "10min" | "5min" | "1min" | "expired";

function playBeep(frequency: number, duration: number, volume = 0.4) {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch {
    // Silent fail if audio context unavailable
  }
}

function playNotificationSound(level: NotificationLevel) {
  switch (level) {
    case "10min":
      playBeep(880, 0.3);
      setTimeout(() => playBeep(880, 0.3), 400);
      break;
    case "5min":
      playBeep(1100, 0.3);
      setTimeout(() => playBeep(1100, 0.3), 300);
      setTimeout(() => playBeep(1100, 0.3), 600);
      break;
    case "1min":
      for (let i = 0; i < 5; i++) {
        setTimeout(() => playBeep(1400, 0.25, 0.5), i * 250);
      }
      break;
    case "expired":
      playBeep(440, 0.5, 0.6);
      setTimeout(() => playBeep(330, 0.8, 0.6), 600);
      break;
  }
}

export function useSessionNotifications() {
  const notifiedRef = useRef<Map<number, Set<NotificationLevel>>>(new Map());

  const { data: sessions } = useListSessions(
    undefined,
    { query: { queryKey: getListSessionsQueryKey(), refetchInterval: 30_000 } }
  );

  const check = useCallback(() => {
    if (!sessions) return;
    const now = Date.now();

    for (const session of sessions) {
      if (session.status !== "active") continue;
      if (!session.endTime) continue;

      const endMs = new Date(session.endTime).getTime();
      const minutesLeft = (endMs - now) / 60_000;

      if (!notifiedRef.current.has(session.id)) {
        notifiedRef.current.set(session.id, new Set());
      }
      const fired = notifiedRef.current.get(session.id)!;

      const notify = (
        level: NotificationLevel,
        title: string,
        description: string,
        variant: "warning" | "error" | "info"
      ) => {
        if (fired.has(level)) return;
        fired.add(level);
        playNotificationSound(level);
        const toastFn =
          variant === "error"
            ? toast.error
            : variant === "warning"
            ? toast.warning
            : toast.info;
        toastFn(title, { description, duration: 8_000 });
      };

      const label = session.deviceName || `جلسة #${session.id}`;

      if (minutesLeft <= 0) {
        notify("expired", "⏱️ انتهت الجلسة!", `${label} — انتهى الوقت`, "error");
      } else if (minutesLeft <= 1.5) {
        notify("1min", "⚠️ دقيقة واحدة متبقية", `${label} — ينتهي بعد دقيقة`, "error");
      } else if (minutesLeft <= 5.5) {
        notify("5min", "🔔 5 دقائق متبقية", `${label} — ينتهي قريباً`, "warning");
      } else if (minutesLeft <= 10.5) {
        notify("10min", "🔔 10 دقائق متبقية", `${label} — تذكير مسبق`, "info");
      }
    }

    // Clean up ended sessions from tracking map
    const activeIds = new Set(sessions.map((s) => s.id));
    for (const id of notifiedRef.current.keys()) {
      if (!activeIds.has(id)) notifiedRef.current.delete(id);
    }
  }, [sessions]);

  useEffect(() => {
    check();
    const interval = setInterval(check, 30_000);
    return () => clearInterval(interval);
  }, [check]);
}
