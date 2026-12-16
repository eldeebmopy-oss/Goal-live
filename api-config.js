/**
 * GoalLive — ملف الربط التلقائي مع API-Football
 * -------------------------------------------------
 * 1. سجل حساب مجاني على: https://www.api-football.com/
 * 2. انسخ مفتاح الـ API الخاص بك وضعه مكان 'YOUR_API_FOOTBALL_KEY'
 * 3. يُفضّل تمرير الطلبات عبر Cloudflare Worker أو Backend بسيط لحماية المفتاح.
 */
const GOALLIVE_API_CONFIG = {
  apiKey: 'e66c37d73509325bef089a3c198a15f2',
  baseUrl: 'https://v3.football.api-sports.io',
  timezone: 'Asia/Kuwait',
  autoRefreshSeconds: 60
};

async function fetchGoalLiveFixtures(dateStr) {
  if (!GOALLIVE_API_CONFIG.apiKey || GOALLIVE_API_CONFIG.apiKey === 'YOUR_API_FOOTBALL_KEY') {
    console.info('[GoalLive] يعمل الآن بالبيانات المدمجة. أضف مفتاح API-Football في api-config.js للتحديث التلقائي.');
    return null;
  }

  const today = dateStr || new Date().toISOString().slice(0, 10);
  try {
    const res = await fetch(`${GOALLIVE_API_CONFIG.baseUrl}/fixtures?date=${today}&timezone=${encodeURIComponent(GOALLIVE_API_CONFIG.timezone)}`, {
      headers: { 'x-apisports-key': GOALLIVE_API_CONFIG.apiKey }
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    if (!json.response || !Array.isArray(json.response)) return null;

    return json.response.map(item => {
      const st = item.fixture.status.short;
      const isLive = ['1H', 'HT', '2H', 'ET', 'P'].includes(st);
      const isFinished = ['FT', 'AET', 'PEN'].includes(st);
      return {
        id: String(item.fixture.id),
        home: item.teams.home.name,
        away: item.teams.away.name,
        league: item.league.name,
        region: ['Saudi Arabia', 'Egypt', 'UAE', 'Qatar', 'Morocco', 'Tunisia', 'Algeria'].includes(item.league.country) ? 'arab' : 'europe',
        time: new Date(item.fixture.date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        status: isLive ? 'live' : (isFinished ? 'finished' : 'upcoming'),
        minute: isLive ? (item.fixture.status.elapsed + "'") : (isFinished ? 'انتهت' : ''),
        homeScore: item.goals.home,
        awayScore: item.goals.away,
        channel: 'البث الرسمي',
        streamType: 'none',
        streamUrl: ''
      };
    });
  } catch (err) {
    console.warn('[GoalLive] تعذر جلب البيانات من API-Football:', err);
    return null;
  }
}
