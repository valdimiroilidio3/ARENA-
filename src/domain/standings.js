const supported=['football','futsal'];
export function calculateStandings({teamIds,matches,rules={}}){
  if(!Array.isArray(teamIds)||new Set(teamIds).size!==teamIds.length)throw new Error('Standings need unique participant IDs.');
  const sport=(rules.sport||'football').toLowerCase();if(!supported.includes(sport))throw new Error(`No standings rules implemented for ${sport}.`);
  const points={win:rules.pointsWin??3,draw:rules.pointsDraw??1,loss:rules.pointsLoss??0};
  const rows=new Map(teamIds.map(id=>[id,{teamId:id,played:0,won:0,drawn:0,lost:0,scored:0,conceded:0,difference:0,points:0}]));
  for(const match of matches){
    if(match.status!=='validated'||match.result?.status!=='final')continue;
    const home=rows.get(match.homeTeamId),away=rows.get(match.awayTeamId);if(!home||!away)throw new Error(`Match ${match.id} contains a non-participant.`);
    const hs=match.result.home,as=match.result.away;if(!Number.isInteger(hs)||!Number.isInteger(as)||hs<0||as<0)throw new Error(`Invalid final score for ${match.id}.`);
    home.played++;away.played++;home.scored+=hs;home.conceded+=as;away.scored+=as;away.conceded+=hs;
    if(hs>as){home.won++;away.lost++;home.points+=points.win;away.points+=points.loss}else if(hs<as){away.won++;home.lost++;away.points+=points.win;home.points+=points.loss}else{home.drawn++;away.drawn++;home.points+=points.draw;away.points+=points.draw}
  }
  const list=[...rows.values()];list.forEach(r=>r.difference=r.scored-r.conceded);
  const order=rules.tiebreakers||['points','difference','scored'];
  for(const key of order)if(!['points','difference','scored','won'].includes(key))throw new Error(`Unsupported tie-breaker: ${key}`);
  return list.sort((a,b)=>{for(const key of order){const delta=b[key]-a[key];if(delta)return delta}return String(a.teamId).localeCompare(String(b.teamId))}).map((row,index)=>({...row,position:index+1,ruleVersion:rules.version||'arena-football-v1',calculationSource:'ARENA_CALCULATED'}));
}
