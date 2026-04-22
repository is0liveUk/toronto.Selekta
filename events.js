export const config = { runtime: 'edge' };

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'Missing ANTHROPIC_API_KEY' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  }

  // Figure out this coming weekend
  const now = new Date();
  const day = now.getDay();
  const daysUntilFriday = (5 - day + 7) % 7 || 7;
  const friday = new Date(now);
  friday.setDate(now.getDate() + (day === 6 || day === 0 ? 0 : daysUntilFriday));
  const sunday = new Date(friday);
  sunday.setDate(friday.getDate() + (day === 0 ? 0 : 2));
  const dateRange = `${friday.toLocaleDateString('en-CA', { month: 'long', day: 'numeric' })} – ${sunday.toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric' })}`;

  const prompt = `Search blogTO events (blogto.com/events), the City of Toronto events calendar (toronto.ca), and any Reddit Toronto posts about this weekend's events.

Find events happening in Toronto the weekend of ${dateRange}.

Return ONLY a valid JSON array (no markdown, no explanation, no backticks) with 10–14 events in this exact format:
[
  {
    "title": "Event name",
    "date": "Sat Apr 26",
    "time": "7:00 PM",
    "neighbourhood": "Kensington Market",
    "vibe": "Indie / Live Music",
    "description": "One sentence description of the event.",
    "source": "blogTO",
    "url": "https://..."
  }
]

Include a mix of: music, arts, food, outdoor, markets, festivals, sports, community.
Neighbourhoods should be real Toronto neighbourhoods (e.g. Distillery District, Queen West, Scarborough, Etobicoke, etc.).
Only include events with specific times and real venues. Do not make up events.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'interleaved-thinking-2025-05-14',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const data = await response.json();

    // Extract the text content from Claude's response
    let rawText = '';
    for (const block of data.content || []) {
      if (block.type === 'text') {
        rawText += block.text;
      }
    }

    // Strip any markdown fences if Claude added them
    const cleaned = rawText.replace(/```json|```/g, '').trim();

    // Find the JSON array
    const start = cleaned.indexOf('[');
    const end = cleaned.lastIndexOf(']');
    if (start === -1 || end === -1) {
      throw new Error('No JSON array found in response');
    }

    const json = cleaned.slice(start, end + 1);
    const events = JSON.parse(json);

    return new Response(JSON.stringify({ events, weekend: dateRange }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 's-maxage=3600, stale-while-revalidate',
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  }
}
