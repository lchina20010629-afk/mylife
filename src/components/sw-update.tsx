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
    const timer = window.setInterval(update, 60 * 60 * 1000);
    update();
    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onChange);
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, []);
  return null;
}
