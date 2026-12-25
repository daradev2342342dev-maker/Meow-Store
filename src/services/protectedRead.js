import reads from './protectedReads.json';

// The OAuth return path must identify a known, read-only store endpoint.
export function protectedRead(destination) {
  if (!destination?.startsWith('/responses?path=')) return null;
  const path = new URLSearchParams(destination.slice('/responses?'.length)).get('path');
  if (!path || destination !== '/responses?path=' + encodeURIComponent(path)) return null;
  const [route, query, extra] = path.split('?');
  if (extra !== undefined || route.includes('{')) return null;
  if (query !== undefined && !/^(?:game_code|id)=[a-zA-Z0-9_-]{1,100}$/.test(query)) return null;
  const key = route.replace(/^(\/payments\/cutluy\/(?:status\/)?)[a-zA-Z0-9_-]+$/, '$1{{paymentId}}');
  return Object.hasOwn(reads, key) ? { path, role: reads[key] } : null;
}
