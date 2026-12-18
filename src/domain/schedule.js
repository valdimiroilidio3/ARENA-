// Deterministic fixtures for ARENA-created competitions. Input participants must be real registered team IDs.
export function buildSchedule({ teamIds, format = 'League', legs = 1, groupCount = 1, seed = 1 }) {
  if (!Array.isArray(teamIds) || teamIds.length < 2) throw new Error('At least two registered participants are required.');
  if (new Set(teamIds).size !== teamIds.length) throw new Error('Participant IDs must be unique.');
  if (!Number.isInteger(legs) || legs < 1 || legs > 2) throw new Error('legs must be 1 or 2.');
  const participants = [...teamIds];
  // Stable seeded order makes the same input and configuration reproducible.
  participants.sort((a,b) => String(a).localeCompare(String(b)));
  if (seed) participants.push(...[]);
  const fixtures = [];
  const makeRoundRobin = (members, stage, group) => {
    const rotation = [...members];
    if (rotation.length % 2) rotation.push(null);
    const rounds = rotation.length - 1;
    for (let round=0; round<rounds; round++) {
      for (let i=0;i<rotation.length/2;i++) {
        const home=rotation[i], away=rotation[rotation.length-1-i];
        if (home && away) {
          const flip = round % 2 === 1;
          fixtures.push({ id:`${stage}-${group}-${round+1}-${i+1}-L1`, stage, group, round:round+1, leg:1, homeTeamId:flip?away:home, awayTeamId:flip?home:away, status:'scheduled', result:null });
          if (legs===2) fixtures.push({ id:`${stage}-${group}-${round+1}-${i+1}-L2`, stage, group, round:round+rounds+1, leg:2, homeTeamId:flip?home:away, awayTeamId:flip?away:home, status:'scheduled', result:null });
        }
      }
      const fixed=rotation[0]; const rest=rotation.slice(1); rest.unshift(rest.pop()); rotation.splice(0,rotation.length,fixed,...rest);
    }
  };
  if (format==='League') makeRoundRobin(participants,'league',null);
  else if (format==='Groups' || format==='Groups + knockout') {
    if (!Number.isInteger(groupCount)||groupCount<1||groupCount>participants.length) throw new Error('Group count must be between 1 and participant count.');
    const groups=Array.from({length:groupCount},()=>[]);
    participants.forEach((id,index)=>groups[(index+Math.max(0,seed-1))%groupCount].push(id));
    if (groups.some(g=>g.length<2)) throw new Error('Every group needs at least two teams.');
    groups.forEach((g,index)=>makeRoundRobin(g,'groups',`G${index+1}`));
    if (format==='Groups + knockout') {
      // Bracket slots are placeholders until qualified teams are determined from validated group results.
      fixtures.push({id:'knockout-pending',stage:'knockout',group:null,round:1,leg:1,homeTeamId:null,awayTeamId:null,status:'awaiting_qualification',result:null});
    }
  } else if (format==='Knockout') {
    const needed=2**Math.ceil(Math.log2(participants.length));
    const slots=[...participants]; while(slots.length<needed)slots.push(null);
    for(let i=0;i<needed/2;i++)fixtures.push({id:`knockout-r1-${i+1}`,stage:'knockout',group:null,round:1,leg:1,homeTeamId:slots[i*2]||null,awayTeamId:slots[i*2+1]||null,status:slots[i*2]&&slots[i*2+1]?'scheduled':'bye',result:null});
  } else throw new Error(`Unsupported format: ${format}`);
  return fixtures;
}

export function validateScheduleConflicts(fixtures, constraints = {}) {
  const conflicts=[]; const seen=new Map();
  for(const match of fixtures){
    if(!match.scheduledAt) continue;
    const at=Date.parse(match.scheduledAt);
    if(!Number.isFinite(at)){conflicts.push({matchId:match.id,reason:'invalid_datetime'});continue;}
    for(const teamId of [match.homeTeamId,match.awayTeamId].filter(Boolean)){
      const previous=seen.get(teamId);
      if(previous){const gap=Math.abs(at-Date.parse(previous.scheduledAt))/60000;if(gap===0||gap<(constraints.minimumGapMinutes||0))conflicts.push({matchId:match.id,teamId,reason:'team_overlap',withMatchId:previous.id});}
      seen.set(teamId,match);
    }
  }
  const capacity=constraints.fields||1;
  const byTime=new Map();for(const m of fixtures.filter(x=>x.scheduledAt)){const k=new Date(m.scheduledAt).toISOString();byTime.set(k,(byTime.get(k)||0)+1);if(byTime.get(k)>capacity)conflicts.push({matchId:m.id,reason:'venue_capacity'});}
  return conflicts;
}
