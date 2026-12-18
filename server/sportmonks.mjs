const BASE='https://api.sportmonks.com/v3/football';
const LEAGUE_IDS=[8,2,27,24];
export const SPORTMONKS_FIXTURE_INCLUDES='events;statistics;periods;participants;venue;sport;lineups;round;stage;premiumOdds;odds;league;prematchNews;inplayOdds;postmatchNews;metadata;predictions;sidelined;formations;referees;ballCoordinates;scores;xGFixture;group;expectedLineups;position;aggregate;season;coaches;tvStations;state;weatherReport;timeline;comments;trends';
export async function getInplayFixtures({token,fetchImpl=fetch,now=Date.now}={}){
 if(!token)throw Object.assign(new Error('SPORTMONKS_API_TOKEN is not configured.'),{status:503,code:'provider_not_configured'});
 const url=new URL(`${BASE}/livescores/inplay`);
 url.searchParams.set('include',SPORTMONKS_FIXTURE_INCLUDES);
 url.searchParams.set('filters',`fixtureLeagues:${LEAGUE_IDS.join(',')}`);
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);
 try{
  const response=await fetchImpl(url,{method:'GET',headers:{Authorization:token,Accept:'application/json'},signal:controller.signal});
  if(response.status===429)throw Object.assign(new Error('Sportmonks rate limit reached.'),{status:429,code:'rate_limited'});
  if(!response.ok)throw Object.assign(new Error(response.status===401||response.status===403?'Sportmonks authorization failed.':'Sportmonks request failed.'),{status:502,code:'provider_error'});
  const payload=await response.json();
  // Consume the fixture collection only; subscription, rate_limit and timezone are deliberately ignored.
  const data=Array.isArray(payload?.data)?payload.data:[];
  return {data,fetched_at:new Date(now()).toISOString()};
 }catch(error){if(error?.name==='AbortError')throw Object.assign(new Error('Sportmonks request timed out.'),{status:504,code:'provider_timeout'});throw error}
 finally{clearTimeout(timer)}
}
