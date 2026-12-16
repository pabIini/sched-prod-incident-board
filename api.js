// The incident API client keeps the latest cursor for refresh and acknowledge.
import { API } from './config.js';

let cursor = null;

/** This board's incidents, newest first; the Worker adds the private session. */
export async function fetchIncidents() {
  const url = new URL(API + '/incidents');
  if (cursor) url.searchParams.set('since', cursor);
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('incidents: ' + res.status + ' ' + await res.text());
  const page = await res.json();
  cursor = page.cursor;
  return page;
}

/** Acknowledge one incident through the Worker without exposing the session. */
export const acks = [];
export async function ack(id) {
  const url = new URL(API + '/ack');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, cursor }),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('ack: ' + res.status + ' ' + await res.text());
  const reply = await res.json();
  acks.push(reply);
  console.info('ack', reply.id, reply.ackedAt, reply.receipt);
  return reply;
}
