// Only cache successful responses with an explicit max-age; never persist the API's text.
export const responseLifetime = (headers) => {
  const control = headers.get('Cache-Control') || '';
  if (/(?:^|,)\s*(?:no-store|no-cache)(?:\s|,|=|$)/i.test(control)) return 0;
  const age = Number(headers.get('Age') || 0);
  const maxAge = /(?:^|,)\s*max-age\s*=\s*"?([0-9]+)"?/i.exec(control);
  return maxAge && Number.isFinite(age) ? Math.max(0, Number(maxAge[1]) - Math.max(0, age)) * 1000 : 0;
};

export const createResponseCache = (fetchResponse, now = Date.now) => {
  const cached = new Map();
  const pending = new Map();
  let blockedUntil = 0;
  const request = (path) => {
    const item = cached.get(path);
    if (item?.expires > now()) return Promise.resolve(item.value);
    cached.delete(path);
    if (pending.has(path)) return pending.get(path);
    if (now() < blockedUntil) return Promise.reject(new Error('YouVersion temporarily unavailable'));
    const work = (async () => {
      let response;
      try { response = await fetchResponse(path); }
      catch (error) {
        // Rate limit responses may be hidden by CORS in browsers.
        blockedUntil = Math.max(blockedUntil, now() + 30_000);
        throw error;
      }
      if (response.status === 429) {
        const retry = response.headers.get('Retry-After');
        const seconds = retry !== null && /^\d+$/.test(retry) ? Number(retry) * 1000
          : retry ? Date.parse(retry) - now() : NaN;
        blockedUntil = Math.max(blockedUntil, now() + (Number.isFinite(seconds) ? Math.max(1000, seconds) : 60_000));
      }
      if (!response.ok || response.status === 204) throw new Error(`YouVersion ${response.status} on ${path}`);
      const receivedAt = now();
      const lifetime = responseLifetime(response.headers);
      const value = await response.json();
      if (lifetime > 0 && receivedAt + lifetime > now()) {
        if (cached.size >= 64) cached.delete(cached.keys().next().value);
        cached.set(path, { value, expires: receivedAt + lifetime });
      }
      return value;
    })();
    pending.set(path, work);
    work.then(() => pending.delete(path), () => pending.delete(path));
    return work;
  };
  return request;
};
