export async function api(path = '', method = 'GET', data) {
  const response = await fetch(`/api/notes${path}`, {
    method,
    ...(data ? { headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data) } : {})
  });
  if (response.status === 204) return;
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error ?? 'The server could not complete the request.');
  return result;
}
