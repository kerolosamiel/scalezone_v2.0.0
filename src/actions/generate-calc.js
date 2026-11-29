'use server';

export async function growthcalc(data) {
  const res = await fetch(
    'https://diverse-mediumaquamarine-dogfish-20.hostingersite.com/webhook/growth-calculator',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    }
  ).catch((err) => console.error('n8n Error:', err));

  return { ok: res.ok, status: res.status, body: await res.json() };
}
