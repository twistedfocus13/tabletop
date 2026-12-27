(async()=>{
 const out=document.querySelector('#results'),host=document.querySelector('#host'),checks=[];
 const sizes=[[320,568],[360,640],[390,844],[430,932],[624,780],[832,1040],[768,540],[640,480],[960,540],[960,1080],[1280,800],[1366,768],[1920,1080],[1920,540]];
 for(const [width,height] of sizes){
  const f=document.createElement('iframe');f.width=width;f.height=height;f.src='qa-layout-fixture.html?qa='+Date.now();await new Promise(r=>{f.onload=r;host.replaceChildren(f)});
  const d=f.contentDocument,w=f.contentWindow,$=id=>d.getElementById(id),r=id=>$(id).getBoundingClientRect(),tab=t=>d.querySelector('[data-r20-tab="'+t+'"]'),ok=(name,pass,detail='')=>{checks.push({name:width+'×'+height+' '+name,pass:!!pass,detail});out.textContent=JSON.stringify(checks,null,2)};
  const bounds=id=>{let b=r(id);return b.left>=-1&&b.right<=width+1&&b.top>=-1&&b.bottom<=height+1};
  tab('settings').click();$('side').scrollTop=0;
  ok('settings header not full height',r('r20Dock').height<Math.max(height*.72,310),'dock='+Math.round(r('r20Dock').height));
  const b=r('gametabs'.replace('gametabs','gmTabs'));ok('native controls reachable without blank viewport',b.top<height+1,'gmTabs.y='+Math.round(b.top));
  ok('sidebar horizontal fit',r('side').left>=-1&&r('side').right<=width+1&&$('side').scrollWidth<=$('side').clientWidth+2,'scroll/client='+$('side').scrollWidth+'/'+$('side').clientWidth);
  tab('dice').click();ok('one dice panel',d.querySelectorAll('#r20Dice #dice').length===1&&$('r20Dice').classList.contains('active'));
  tab('chat').click();ok('one chat panel',d.querySelectorAll('#r20Chat #logSec').length===1&&$('r20Chat').classList.contains('active'));
  tab('players').click();ok('one players panel',d.querySelectorAll('#r20Players #players').length===1&&$('r20Players').classList.contains('active'));
  $('saveIssue').hidden=false;$('saveIssue').textContent='Game not saved on this device. Keep this tab open and retry.';$('saveRetry').hidden=false;
  ok('save warning within viewport',bounds('saveWarning'),'width='+Math.round(r('saveWarning').width));
 }
 host.replaceChildren();out.textContent=JSON.stringify({total:checks.length,passed:checks.filter(c=>c.pass).length,failures:checks.filter(c=>!c.pass),checks},null,2);
})().catch(e=>document.querySelector('#results').textContent+='\nERROR '+e.stack)
