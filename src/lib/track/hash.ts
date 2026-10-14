export async function hashVisitorIP(ip: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(salt),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  // Hash the IP + current UTC date so it rotates daily
  const dateStr = new Date().toISOString().split('T')[0];
  const data = enc.encode(`${ip}-${dateStr}`);
  
  const signature = await crypto.subtle.sign('HMAC', keyMaterial, data);
  const hashArray = Array.from(new Uint8Array(signature));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  return hashHex.slice(0, 16);
}
