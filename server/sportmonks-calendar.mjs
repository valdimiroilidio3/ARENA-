import {SPORTMONKS_FIXTURE_INCLUDES} from './sportmonks.mjs';
const BASE='https://api.sportmonks.com/v3/football';
export async function getFixturesByDate({token,date,fetchImpl=fetch,now=Date.now}={}){
 if(!token)throw Object.assign(new Error('SPORTMONKS_API_TOKEN is not configured.'),{status:503,code:'provider_not_configured'});
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date||''))throw Object.assign(new Error('A date in YYYY-MM-DD format is required.'),{status:400,code:'invalid_date'});
 const parsed=new Date(`${date}T00:00:00Z`);if(Number.isNaN(parsed.getTime())||parsed.toISOString().slice(0,10)!==date)throw Object.assign(new Error('The requested date is invalid.'),{status:400,code:'invalid_date'});
 const url=new URL(`${BASE}/fixtures/date/${date}`);url.searchParams.set('include',SPORTMONKS_FIXTURE_INCLUDES);
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);
 try{const response=await fetchImpl(url,{method:'GET',headers:{Authorization:token,Accept:'application/json'},signal:controller.signal});if(response.status===429)throw Object.assign(new Error('Sportmonks rate limit reached.'),{status:429,code:'rate_limited'});if(!response.ok)throw Object.assign(new Error(response.status===401||response.status===403?'Sportmonks authorization failed.':'Sportmonks request failed.'),{status:502,code:'provider_error'});const payload=await response.json();const data=Array.isArray(payload?.data)?payload.data:[];return{data,fetched_at:new Date(now()).toISOString()}}catch(error){if(error?.name==='AbortError')throw Object.assign(new Error('Sportmonks request timed out.'),{status:504,code:'provider_timeout'});throw error}finally{clearTimeout(timer)}
}
