'use server';

export async function growthcalc(data) {
  const res = await fetch(
    'https://diverse-mediumaquamarine-dogfish-20.hostingersite.com/webhook-test/growth-calculator',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    }
  ).catch((err) => console.error('n8n Error:', err));

  return await res.json();
}
