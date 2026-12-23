export function track(kind: "visit" | "cv_download") {
  fetch(`/api/stats/${kind}`, { method: "POST", keepalive: true }).catch(() => undefined);
}
