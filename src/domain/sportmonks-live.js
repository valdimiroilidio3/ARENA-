export function getFixtureSides(participants=[]){
 const sides={home:null,away:null};
 for(const participant of participants){const location=participant?.meta?.location;if(location==='home'&&!sides.home)sides.home=participant;if(location==='away'&&!sides.away)sides.away=participant}
 return sides;
}
export function getCurrentScore(scores=[],participants=[]){
 const sides=getFixtureSides(participants);const ids=new Map([[sides.home?.id,'home'],[sides.away?.id,'away']]);const result={home:null,away:null};
 for(const entry of scores){if(entry?.description!=='CURRENT')continue;const score=entry.score||{};const side=ids.get(entry.participant_id);if(side&&Number.isFinite(Number(score.goals)))result[side]=Number(score.goals)}
 return result;
}
// Team/player records use `type`; season-level rows use `statistic_type`.
export function statisticCodeMap(entries=[]){const out=new Map();for(const entry of entries){const code=entry?.type?.code??entry?.statistic_type?.code;if(typeof code==='string'&&code.length)out.set(code,entry?.value??null)}return out}
const eventMinute=e=>Number.isFinite(Number(e?.minute))?Number(e.minute):-1;
const eventOrder=e=>Number.isFinite(Number(e?.extra_minute))?Number(e.extra_minute):0;
export function getLatestGoalAndCards(events=[]){
 const ordered=[...events].sort((a,b)=>eventMinute(b)-eventMinute(a)||eventOrder(b)-eventOrder(a)||(Number(b?.sort_order)||0)-(Number(a?.sort_order)||0));
 const code=e=>String(e?.type?.code||'').toLowerCase();
 return {goal:ordered.find(e=>code(e).includes('goal'))||null,yellow:ordered.find(e=>code(e).includes('yellowcard'))||null,red:ordered.find(e=>code(e).includes('redcard')||code(e).includes('yellowred'))||null};
}
export function getMatchMinute(periods=[],fetchedAt=Date.now(),now=Date.now()){
 const active=periods.filter(p=>p?.ticking===true).sort((a,b)=>(Number(b?.sort_order)||0)-(Number(a?.sort_order)||0));
 const chosen=active[0]||[...periods].sort((a,b)=>(Number(b?.sort_order)||0)-(Number(a?.sort_order)||0))[0];
 if(!chosen||chosen.minutes==null||!Number.isFinite(Number(chosen.minutes)))return null;
 const base=Number(chosen.minutes);if(chosen.ticking!==true)return base;
 const age=Math.max(0,Math.floor((Number(now)-new Date(fetchedAt).getTime())/60000));return Number.isFinite(age)?base+age:base;
}
export function fixtureHasLiverpool(fixture,teamId=8){return (fixture?.participants||[]).some(p=>String(p?.id)===String(teamId));}
export function asCount(value){const n=Number(value);return Number.isFinite(n)?n:0}
export function asRate(value){const n=Number(value);return Number.isFinite(n)?n:'—'}
