export function startVisiblePolling(callback: () => Promise<void>, intervalMs: number) {
  let active = true;
  let inFlight = false;

  const poll = async () => {
    if (!active || document.visibilityState !== "visible" || inFlight) return;
    inFlight = true;
    try {
      await callback();
    } finally {
      inFlight = false;
    }
  };
  const onVisibilityChange = () => {
    if (document.visibilityState === "visible") void poll();
  };

  document.addEventListener("visibilitychange", onVisibilityChange);
  const timer = window.setInterval(() => void poll(), intervalMs);
  void poll();

  return () => {
    active = false;
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.clearInterval(timer);
  };
}
