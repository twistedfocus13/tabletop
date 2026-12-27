const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','tabletop.js'),'utf8');
function section(a,b){return src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+a.length))}
function harness(){
 let next=1, timers=new Map(), events={}, docEvents={}, writes=[], fail=false;
 const notice={hidden:true,textContent:'',style:{}}, state={players:{a:{online:true,name:'Fixture'}},maps:{b:'image'},figures:{p:{x:1}},boards:[],boardLib:{}};
 const ctx={state,isHost:true,roomCode:'FIX001',store:{set(k,v){if(fail)return false;writes.push(JSON.parse(JSON.stringify(v)));return true}},votfCaptureLoadedScenes:()=>{},setTimeout:f=>{let id=next++;timers.set(id,f);return id},clearTimeout:id=>timers.delete(id),addEventListener:(n,f)=>events[n]=f,document:{hidden:true,addEventListener:(n,f)=>docEvents[n]=f},$:id=>id==='saveIssue'?notice:id==='saveRetry'?{hidden:true}:null,status:()=>{}};
 vm.createContext(ctx);vm.runInContext(section('let saveTimer = 0', '// ====================================================================='),ctx);
 return {ctx,state,writes,notice,hide:()=>events.pagehide?.(),background:()=>docEvents.visibilitychange?.(),tick:()=>{for(let [id,f] of [...timers]){timers.delete(id);f()}},fail:v=>fail=v};
}
test('host save is flushed when the page closes before debounce',()=>{const h=harness();h.ctx.save();h.state.figures.p.x=7;h.hide();assert.equal(h.writes.length,1);assert.equal(h.writes[0].state.figures.p.x,7);assert.equal(h.writes[0].state.players.a.online,false);assert.deepEqual(h.writes[0].state.maps,{});h.tick();assert.equal(h.writes.length,1)});
test('backgrounding flushes pending host change without duplicate writes',()=>{const h=harness();h.ctx.save();h.background();h.hide();assert.equal(h.writes.length,1)});
test('failure stays visible and retry persists state',()=>{const h=harness();h.fail(true);h.ctx.save();h.tick();assert.equal(h.writes.length,0);assert.equal(h.notice.hidden,false);assert.match(h.notice.textContent,/not saved/i);h.fail(false);h.hide();assert.equal(h.writes.length,1);assert.equal(h.notice.hidden,true)});
test('player does not write host data',()=>{const h=harness();h.ctx.isHost=false;h.ctx.save();h.hide();h.tick();assert.equal(h.writes.length,0)});
test('ordinary debounce keeps final state',()=>{const h=harness();h.ctx.save();h.state.figures.p.x=3;h.ctx.save();h.state.figures.p.x=5;h.tick();assert.equal(h.writes.length,1);assert.equal(h.writes[0].state.figures.p.x,5)});
