export function caseRequest(path, options) {
  return apiRequest("kn1ghts/" + path, options);
}

export async function apiRequest(
  path,
  { signal, body, nonce, method = body ? "POST" : "GET", urlRoot = "" } = {},
) {
  const response = await fetch(urlRoot + "/api/v1/" + path, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: {
      Accept: "application/json",
      ...(body && { "Content-Type": "application/json", "CSRF-Token": nonce }),
    },
    credentials: "same-origin",
    cache: "no-store",
    redirect: "error",
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(8000)])
      : AbortSignal.timeout(8000),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.success !== true || !payload.data) {
    throw Object.assign(new Error("Agency request failed"), {
      status: response.status,
      code: payload?.error?.code,
      detail: payload?.error?.message,
      details: payload?.error?.details,
      outcome: payload?.data?.status,
      until: payload?.data?.until,
      retryAfter: response.headers.get("Retry-After"),
    });
  }
  return payload.data;
}

export function failureLabel(error) {
  if (error.code === "event_closed")
    return "The competition has ended. Submissions are closed.";
  if (error.code === "event_upcoming")
    return "Submissions open when the competition begins.";
  if (error.status === 401)
    return "Your session expired. Sign in again to continue.";
  if (error.status === 404) return "This stage is unavailable.";
  if (error.status === 423 || error.outcome === "restricted") {
    const until = Date.parse(error.until);
    return Number.isFinite(until)
      ? "Submissions are restricted until " +
          new Intl.DateTimeFormat("en-IN", {
            timeZone: "Asia/Kolkata",
            dateStyle: "medium",
            timeStyle: "short",
          }).format(until) +
          " IST."
      : "Submissions are restricted.";
  }
  if (error.status === 429 || error.outcome === "ratelimited") {
    const after = Number(error.retryAfter);
    return Number.isSafeInteger(after) && after > 0
      ? "Submission limit reached. Try again in " + after + " seconds."
      : "Submission limit reached.";
  }
  if (error.status === 403)
    return "This action is unavailable for your session.";
  return "The agency service could not confirm the request.";
}
