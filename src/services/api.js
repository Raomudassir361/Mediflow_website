let accessToken = null;
let refreshRequest = null;

function isLocalHostname(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.example') ||
    ['::1', '0.0.0.0'].includes(host)
  ) {
    return true;
  }

  const octets = host.split('.').map(Number);
  if (octets.length !== 4 || octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) {
    return false;
  }
  return octets[0] === 0 || octets[0] === 10 || octets[0] === 127 ||
    (octets[0] === 169 && octets[1] === 254) ||
    (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
    (octets[0] === 192 && octets[1] === 168);
}

function getApiBaseUrl() {
  const configuredUrl =
    import.meta.env.VITE_API_BASE_URL?.trim() ||
    (import.meta.env.DEV ? 'http://localhost:5000/api/v1' : '');
  if (!configuredUrl) {
    throw new Error('Set VITE_API_BASE_URL to the MediFlow API URL ending in /api/v1.');
  }

  let url;
  try {
    url = new URL(configuredUrl);
  } catch {
    throw new Error('VITE_API_BASE_URL must be an absolute URL ending in /api/v1.');
  }

  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const localDevelopmentUrl =
    import.meta.env.DEV &&
    url.protocol === 'http:' &&
    ['localhost', '127.0.0.1', '::1'].includes(host);
  const deployedUrl = url.protocol === 'https:' && !isLocalHostname(url.hostname);

  if (
    (!localDevelopmentUrl && !deployedUrl) ||
    url.pathname.replace(/\/+$/, '') !== '/api/v1' ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(import.meta.env.DEV
      ? 'VITE_API_BASE_URL must be a public HTTPS URL, or localhost over HTTP during development, ending in /api/v1.'
      : 'VITE_API_BASE_URL must be the deployed HTTPS API URL ending in /api/v1.');
  }

  return url.toString().replace(/\/+$/, '');
}

async function readResponse(response) {
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const fieldErrors = result?.errors
      ? Object.entries(result.errors).map(([field, message]) => `${field}: ${message}`).join('; ')
      : '';
    const message = result?.message || `MediFlow API request failed (${response.status}).`;
    const error = new Error(fieldErrors ? `${message} (${fieldErrors})` : message);
    error.status = response.status;
    error.details = result?.errors;
    throw error;
  }
  return result;
}

async function send(path, options = {}) {
  const apiBaseUrl = getApiBaseUrl();
  let response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error('Could not reach the MediFlow API. Check that the backend is running and allows this website origin.');
  }
  return readResponse(response);
}

async function refreshAccessToken() {
  if (!refreshRequest) {
    refreshRequest = send('/auth/refresh', { method: 'POST', body: '{}' })
      .then((result) => {
        accessToken = result?.data?.accessToken || null;
        if (!accessToken) throw new Error('The API did not return an access token.');
        return accessToken;
      })
      .catch((error) => {
        accessToken = null;
        throw error;
      })
      .finally(() => {
        refreshRequest = null;
      });
  }
  return refreshRequest;
}

export async function apiRequest(path, { auth = false, ...options } = {}) {
  if (!auth) return send(path, options);

  if (!accessToken) {
    await refreshAccessToken();
  }

  try {
    return await send(path, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${accessToken}`,
      },
    });
  } catch (error) {
    if (error.status !== 401) throw error;
    await refreshAccessToken();
    return send(path, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }
}

export function setAccessToken(token) {
  accessToken = token || null;
}

export function clearAccessToken() {
  accessToken = null;
}

