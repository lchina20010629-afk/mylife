"use client";

import { useEffect } from "react";

export function ServiceWorkerUpdate() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    let refreshing = false;
    let hadController = Boolean(navigator.serviceWorker.controller);
    const onChange = () => {
      if (!hadController) {
        hadController = true;
        return;
      }
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onChange);
    const update = () => {
      void navigator.serviceWorker.getRegistration().then((registration) => registration?.update());
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") update();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", update);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") update();
    }, 3 * 60 * 1000);
    update();
    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onChange);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", update);
      window.clearInterval(timer);
    };
  }, []);
  return null;
}
