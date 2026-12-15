// Guided Stop Lab. The free editor opens separately so changing exercises keeps its work intact.
const $ = name => document.getElementById('cnc-'+name)
const lab = $('lab')
const tasks=[
 ['Find work zero',78,'Click G54 in N10 and choose TOP. Compare X−32 in N30 with X32 in N50. How far does the tool center travel?','The first 32 mm takes you from X−32 to X0. Measure from the center of the cutter.'],
 ['Run the original',130,'Run the original program with N80 empty. Look at the slot from above when the cycle ends.','Keep MEM selected and press CYCLE START once. Wait for END, then press TOP.'],
 ['Enter M30',195,'End the run at N80. Enter M30, insert it and run the program. Watch what happens to the second leg.','Choose EDIT. Click N80 and press M, 3, 0, then INSERT. Select MEM and press CYCLE START.'],
 ['Continue after M00',316,'Replace M30 with M00. Leave Optional Stop off. Stop at N80 and finish the L with a second press.','Press EDIT and select N80. DELETE clears its word. Type M00, then press INSERT, MEM and CYCLE START. Check the next block.'],
 ['Catch a moving cut',397,'Start with M00 already stored. Press FEED HOLD during N50, within 8 mm of X0. Check the remaining distance.','Press CYCLE START. Watch X rise from −32. Aim for zero. If you stop too soon, press CYCLE START again.'],
 ['Test both switch positions',465,'Replace M00 with M01. Run with Optional Stop off. Load new stock, switch Optional Stop on and run again.','Enter M01 at N80. The first test should reach N140. The second should wait at N80 with N90 next.'],
 ['Solve the last challenge',547,'Keep Optional Stop off. Choose a word at N80 that waits after the first slot, then lets you finish the L with one more press.','An end goes back to the top. An optional stop depends on a switch. Find the word that always waits for the next start.']
]
const done = new Set()
let index = -1, live, answered = false, passed = false, timer
function populate() {
 $('score').textContent = done.size+' / '+tasks.length
 $('select').replaceChildren(...tasks.map(([s],i)=>new Option((done.has(i)?'✓ ':String(i+1).padStart(2,'0')+'  ')+s,i)))
 $('select').value = String(index)
}
function feedback(h,msg,ok=false) {
 $('box').classList.toggle('good',ok)
 $('stat').textContent=h
 $('hint').textContent=msg
 if(!ok)return
 passed=true
 done.add(index)
 populate()
 $('next').textContent = index === 6 ? (done.size===7?'Start again':'First unfinished →') : 'Next exercise →'
}
function exercise(k) {
 if(!Number.isInteger(k)||k<0||k>=tasks.length)k=0
 index=k;live=null;answered=false;passed=false
 const [title,,goal,hint]=tasks[k]
 $('select').value=String(k)
 $('goal').textContent=goal
 $('extra').textContent=hint
 $('help').open=false
 $('answers').hidden=true
 $('next').textContent=k===6?'Back to start':'Next exercise →'
 $('prev').disabled=k===0
 $('part').textContent=String(k+1).padStart(2,'0')+' / 07'
 const seconds=tasks[k][1]
 const time=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 $('align').textContent=time
 $('chapter').search='?t='+seconds
 $('chapter').setAttribute('aria-label','Watch '+title+' on YouTube at '+time+' (opens in a new tab)')
 lab.title='Stop Lab · '+title
 feedback('LOADING','Preparing the simulator…')
 clearTimeout(timer)
 timer=setTimeout(()=>{if(!live)feedback('CHECK DISPLAY','The panel could not start. Enable hardware acceleration and use a browser with WebGL 2, then retry.')},14000)
 lab.src='/cnc-lab/stop/?lesson='+k
}
function step(k) {
 let url=new URL(location.href)
 url.searchParams.set('exercise',k+1)
 history.replaceState(null,'',url)
 exercise(k)
 if(innerWidth<900)$('stage').scrollIntoView({block:'start'})
}
function assess(v){
 const {lesson:k,state,seen54,seenTop,code,selected,entry,mode,runs,number:n,optional:opt,hoverStop:held,coord,note}=v
 const last=runs.at(-1),hit=(word,status,line,optional=false)=>runs.find(x=>x.code===word&&x.reason===status&&x.block===line&&x.optional===optional)
 let update=msg=>feedback(state+(n&&state!=='READY'&&mode!=='EDIT'?'   /   N'+10*n:''),msg)
 const win=msg=>feedback('CHECK PASSED',msg,true)
 const choose=w=>{
   if(mode!=='EDIT')return 'Choose EDIT to change the word at N80.'
   if(!selected)return 'Click the N80 row in the program.'
   if(code&&!entry)return 'Press DELETE to clear the old word.'
   if(entry.length===3)return 'The word is in ENTRY. Press INSERT to store it.'
   return w?'On the keypad, press '+w.split('').join(', ')+'.':'Type your choice on the keypad.'
 }
 $('answers').hidden=true
 if(k===0){
  if(!seen54)return update('Click G54 in the first numbered block.')
  if(!seenTop)return update('Choose TOP above the part. Find the work origin.')
  if(answered)return win('64 mm. The two 32 mm distances meet at work zero.')
  update('How far does the cutter travel from X−32 to X32?')
  $('answers').hidden=false;return
 }
 if(k===1&&hit('','END',140))return seenTop?win('N140 ended the cycle. The tool finished at X32, Y22 and Z12. Both legs are visible.'):update('Both cuts ran. Press TOP to inspect the L.')
 if(k===2&&hit('M30','END',80))return win('One slot. N80 ended the run. Pressing Cycle Start again begins at the top on this stock.')
 if(k===4&&held!==null)return win('Held at X'+held+' in N50, with '+(32-Number(held)).toFixed(3)+' mm left. The spindle can still turn. Resume with Cycle Start.')
 if(k===3||k===6){
   const p=runs.find(a=>a.reason==='M00 STOP'&&!a.optional&&a.block===80&&runs.some(z=>z.attempt===a.attempt&&z.reason==='END'&&z.block===140))
   if(p)return win('N80 waited with the switch off. Your next start completed the second slot and reached N140.')
 }
 const off=runs.find(a=>a.code==='M01'&&!a.optional&&a.reason==='END'&&a.block===140)
 if(k===5&&off&&runs.some(a=>a.attempt>off.attempt&&!a.replay&&a.reason==='M01 STOP'&&a.block===80&&a.optional))return win('Off ran through N80. On paused at the same word. N90 is next.')
 if(state==='RUN')return update(k===4?n===5?'Watch X. Press FEED HOLD near zero.':n>5?'N50 has passed. Click Retry.':'Get ready for N50. Watch X.':n>8?'Watch Y rise toward 22.':'Follow the active block. Watch what happens at N80.')
 if(state==='HOLD')return update(k===4&&n>=5&&Number(coord[0])>8?'You passed the target window. Click Retry for a fresh blank.':'Motion is held. Press CYCLE START to continue.')
 if(state.endsWith('STOP')){
   if((k===6||k===3)&&state==='M00 STOP'&&!opt)return update('First check passed. N90 is next. Press CYCLE START once more.')
   return update('Read the stop code and switch. Click Retry to reset this exercise.')
 }
 if(state==='END'){
   if(k===5&&off&&last===off)return update('Test A passed. Choose NEW STOCK and turn OPTIONAL STOP on.')
   return update(k===6?'The cycle ended. Can you make it wait at N80? Click Retry.':'Check N80 and the switch. Click Retry to start again.')
 }
 if(note&&/before|CLEAR|then press|first\./.test(note))return update(note)
 if(k===1)return update(code?'Clear N80 or click Retry.':mode==='EDIT'?'Select MEM.':'N80 should be empty. Press CYCLE START.')
 if(k===4)return update(code!=='M00'?'Use Retry to restore M00.':'Press CYCLE START and watch for N50.')
 let word=['','','M30','M00','','M01',''][k]
 if(k===6&&code==='M01'&&!selected&&mode==='MEM')return update('M01 is left from the last test. Select EDIT to make your choice.')
 if(k!==6&&word!==code||!code||entry)return update(choose(word))
 if(mode==='EDIT')return update('Read N80 in the program, then select MEM.')
 if(k===5&&off&&!opt)return update('Turn OPTIONAL STOP on for Test B.')
 if(opt&&(k!==5||!off))return update('Turn OPTIONAL STOP off before Cycle Start.')
 return update('Press CYCLE START and watch the program pointer.')
}
window.addEventListener('message',e=>{
 if(e.source!==lab.contentWindow || e.origin!==location.origin)return
 if(e.data?.tag==='StopLabError'){
  clearTimeout(timer)
  feedback('3D UNAVAILABLE','Use a WebGL 2 browser with hardware acceleration, then retry.')
  return
 }
 if(e.data?.tag!=='StopLab'||e.data.lesson!==index||passed)return
 clearTimeout(timer)
 live=e.data
 assess(live)
})
for(const i of [32,64,74]){
 const a=document.createElement('button')
 a.textContent=i+' mm'
 a.onclick=()=>{
   if(i===64){answered=true;assess(live)}
   else feedback('TRY AGAIN',i===32?'That only gets you to work zero. Add the travel on the other side.':'Use the center of the tool. Ignore the rounded ends of the slot.')
 }
 $('answers').append(a)
}
$('select').onchange=()=>step(Number($('select').value))
$('reset').onclick=()=>step(index)
$('prev').onclick=()=>step(Math.max(0,index-1))
$('next').onclick=()=>step(index===6?(passed&&done.size<7?tasks.findIndex((_,i)=>!done.has(i)):0):index+1)
$('enlarge').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else if(lab.requestFullscreen)await lab.requestFullscreen()
  else throw Error('Use focus mode')
  lab.focus()
 }catch{
  $('stage').classList.toggle('wide')
  $('enlarge').textContent=$('stage').classList.contains('wide')?'Restore view':'Expand panel'
 }
}
populate()
exercise(Number(new URLSearchParams(location.search).get('exercise'))-1)
