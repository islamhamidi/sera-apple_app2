// Three bots play the whole story at once, so a change to config.js shows its effect on pacing. npm run balance
// "skill" is how many snacks a bot eats before it stops a run; "tps" is how fast it taps the tree.
const { chromium } = require('playwright'), serve = require('./serve');
const bot = function (opt) {
 const {skill,tps,maxSec,stopLoop}=opt; let t=0,lastHead='',wait=0,tapAcc=0; const log=[],runs=[]; let loopStart=0,runT=0,orchT=0;let lastLoop=S.loop,loopRuns0=S.runs;
 function bfs(){const [hx,hy]=R.body[0];const a=[R.apple,R.portalApple].filter(Boolean);const goal=(x,y)=>a.some(q=>x>=q.x&&y>=q.y&&x<q.x+q.n&&y<q.y+q.n&&!q.eaten[(y-q.y)*q.n+x-q.x]);
  const B=new Set(R.body.slice(0,-1).map(p=>p[0]+','+p[1]).concat(R.weeds.map(w=>w.x+','+w.y)));const seen=new Set([hx+','+hy]);let q=[[hx,hy,null]];
  const opp={up:'down',down:'up',left:'right',right:'left'};let first=true;
  while(q.length){const n=[];for(const [x,y,f] of q){for(const d in DIRS){if(!f&&d===opp[R.dir])continue;const nx=x+DIRS[d][0],ny=y+DIRS[d][1],k=nx+','+ny;if(nx<0||ny<0||nx>=R.cols||ny>=R.rows||B.has(k)||seen.has(k))continue;seen.add(k);const ff=f||d;if(goal(nx,ny))return ff;n.push([nx,ny,ff]);}}q=n;}
  for(const d in DIRS){if(d===opp[R.dir])continue;const nx=hx+DIRS[d][0],ny=hy+DIRS[d][1];if(nx>=0&&ny>=0&&nx<R.cols&&ny<R.rows&&!B.has(nx+','+ny))return d}return null;}
 const dt=1/60;
 while(t<maxSec&&S.loop<stopLoop){t+=dt;step();
  if(scene==='play'){orchT+=dt;tapAcc+=tps*dt;if(tapAcc>=1){tapAcc--;tapTree(360,420);}
   if(T.golden&&T.golden.life<4&&!(T.golden.fly>0)){scenes.play.down(...heartPos(T.golden));}
   if(Math.floor(t*4)!==Math.floor((t-dt)*4)){ if(checkupReady()){scene='checkup';wait=3;continue}
     S.buyMode=0; for(const u of ALL_UPS.filter(u=>u.loop<=S.loop&&S.up[u.id]<u.max()&&u.id!=='bites'))if(S.apples>=upPrice1(u)){S.buyMode=1;buyUpgrade(u)}
     S.buyMode=1;for(let i=0;i<30&&S.apples>=upPrice1(UPGRADES[0]);i++)buyUpgrade(UPGRADES[0]);
     for(const h of HELPERS.filter(h=>h.loop<=S.loop&&!h.team))if(!stackFull(h)&&S.apples>=helpPrice(h))buyHelper(h);
     if(S.appetite>=appetiteNeed()){startRun();window.__first=window.__first||t;}}
  } else if(scene==='run'){runT+=dt; if(R.dead||R.revive>0)continue; if(R.apples>=skill){R.cause='the garden wall';runs.push([+t.toFixed(0),R.apples,R.harvest]);endRun();wait=2.5;continue}
    const k=R.body[0].join();if(R.waitingInput||k!==lastHead){lastHead=k;const d=bfs();if(d)queueTurn(d)}
  } else { wait-=dt; if(wait<0){wait=1.5; if(scene==='claim')scene='harvest';else if(scene==='harvest')collectHarvest();else if(scene==='checkup'){doCheckup();}else if(scene==='unlock')afterUnlock();else if(scene==='weeds')weedsOk();else scene='play';}}
  if(S.loop!==lastLoop){log.push({done:lastLoop,min:+((t-loopStart)/60).toFixed(1),runs:S.runs-loopRuns0,vit:S.vitamins,runPct:Math.round(100*runT/(runT+orchT))});lastLoop=S.loop;loopStart=t;loopRuns0=S.runs;runT=orchT=0}
 } return {totalMin:+(t/60).toFixed(1),log,loop:S.loop,firstRunAt:window.__first,seeds:S.totalSeeds,first:runs.slice(0,4),scene,apples:S.loopApples/loopGoal()}};
(async () => {
  const srv = await serve(), b = await chromium.launch(); let bad = 0;
  await Promise.all([[5, 4], [8, 4], [14, 5]].map(async ([skill, tps]) => {
    const p = await b.newPage({ serviceWorkers: 'block' }); p.on('pageerror', e => { bad++; console.log('FAIL', e.message); });
    await p.addInitScript(() => { window.GAME_CLOCK = { now: () => 0 }; }); await p.goto(srv.url); await p.waitForTimeout(900);
    const r = await p.evaluate(([f, o]) => { startGame(); return eval('(' + f + ')')(o); }, [bot.toString(), { skill, tps, maxSec: 3600 * 6, stopLoop: 25 }]);
    const longest = Math.max(...r.log.map(l => l.min)), ok = r.loop === 25 && r.totalMin > 80 && r.totalMin < 240 && longest < 25; if (!ok) bad++;
    console.log(`${ok ? 'ok   ' : 'FAIL '} ${skill} snacks a run: story in ${r.totalMin} min, longest loop ${longest} min, ${r.seeds} seeds\n       ` + r.log.map(l => l.min).join(' '));
  }));
  await b.close(); srv.close(); process.exitCode = bad ? 1 : 0;
})();
