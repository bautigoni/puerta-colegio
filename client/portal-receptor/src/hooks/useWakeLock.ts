import { useEffect, useState } from "react";

interface WakeLockSentinel {
  release: () => Promise<void>;
  released: boolean;
  addEventListener: (type: "release", listener: () => void) => void;
}

type NavigatorWithWakeLock = Navigator & {
  wakeLock?: {
    request: (type: "screen") => Promise<WakeLockSentinel>;
  };
};

export const useWakeLock = () => {
  const [active, setActive] = useState(false);

  useEffect(() => {
    let sentinel: WakeLockSentinel | null = null;
    let disposed = false;

    const requestLock = async () => {
      const wakeLock = (navigator as NavigatorWithWakeLock).wakeLock;
      if (!wakeLock || document.visibilityState !== "visible") {
        return;
      }

      try {
        sentinel = await wakeLock.request("screen");
        setActive(true);
        sentinel.addEventListener("release", () => setActive(false));
      } catch {
        setActive(false);
      }
    };

    const handleVisibility = () => {
      if (!disposed && document.visibilityState === "visible") {
        void requestLock();
      }
    };

    void requestLock();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", handleVisibility);
      void sentinel?.release();
    };
  }, []);

  return active;
};
