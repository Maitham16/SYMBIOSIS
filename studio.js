const $=id=>document.getElementById(id)
const show=(id,text)=>$(id).textContent=text
let seed=41,need=3,incoming=24,adapt=true,credit=false
let tide=0,pod=4,seat=0,angle='wide',a,b
let playing=false,speed=4,then,carry=0
const historyNow=()=>credit?b:a
const current=()=>historyNow()[tide]
const reef=Reef($('city'),(i,j)=>{
    play(false)
    pod=i
    seat=j
    refresh()
})
const shots=document.querySelectorAll('[data-shot]')
function camera(name){
    angle=name
    reef.view(name)
    for(const e of shots)e.setAttribute('aria-pressed',e.dataset.shot===name)
}
for(const e of shots)e.onclick=()=>camera(e.dataset.shot)
const seats=Array.from({length:8},(_,j)=>{
    const row=document.createElement('button')
    row.id='seat'+j
    row.onclick=()=>{
        seat=j
        play(false)
        refresh()
    }
    $('seats').append(row)
    return row
})
function inspect(f){
    const p=f.pods[pod]
    show('island','Shell '+(pod+1))
    show('lock',!tide?'Ready':p.hands+' pulls · '+(p.open?'Open':'Shut'))
    seats.forEach((row,j)=>{
        const c=f.slots[pod*8+j]
        row.textContent=c?j+1:'–'
        row.className=!c?'vacant':(c.guest?'purple':'coral')+
            (c.action==='Pull'?' pulled':'')
        row.setAttribute('aria-pressed',j===seat)
        row.title=c?'Crab '+c.id+' · '+c.action:'Empty seat'
    })
    const c=f.slots[pod*8+seat]
    $('portrait').disabled=!c
    show('crab',c?(c.guest?'Visitor':'Resident')+' #'+c.id:'Empty seat')
    show('decision',c?c.action+' · '+c.gain.toFixed(2)+' food':'No meal')
    show('energy',c?'Energy '+c.energy.toFixed(1)+' · Credit '+
        Math.round(c.credit*100)+'%':'No occupant')
}
function graph(){
    const g=$('graph').getContext('2d')
    const X=t=>9+t*2,Y=n=>147-n*1.38
    g.clearRect(0,0,618,157)
    g.lineWidth=2
    g.strokeStyle='#b8d5d9'
    for(const x of [X(61),X(tide)])g.strokeRect(x,8,1,140)
    for(const [key,color] of [['residents','#d94931'],['guests','#7736c2']]){
        g.beginPath()
        g.strokeStyle=color
        g.lineWidth=4
        for(let t=0;t<=tide;t++)g.lineTo(X(t),Y(historyNow()[t][key]))
        g.stroke()
    }
}
function refresh(){
    const f=current(),other=(credit?a:b)[tide]
    show('counter',f.alive)
    show('residents',f.residents)
    show('guests',f.guests)
    show('open',f.open+' / 12')
    show('hands',f.hands)
    show('pair',(credit?'Equal shares':'With memory')+' · '+other.alive+' alive')
    show('mode',tide<=60?'Before arrival':credit?'Credit active':'Equal shares')
    show('world','Lagoon '+seed)
    $('number').value=$('tide').value=tide
    for(const [id,on] of [['equal',!credit],['memory',credit],['learn',adapt]])
        $(id).setAttribute('aria-pressed',on)
    show('learn',adapt?'Learning on':'Learning off')
    inspect(f)
    graph()
    reef.set(f,pod,seat)
    if(angle==='crab'&&$('portrait').disabled)camera('shell')
    if(angle==='crab')camera(angle)
    if(angle==='shell')camera(angle)
}
function play(on){
    playing=on
    carry=0
    show('play',on?'Pause':'Play')
}
function go(t){
    play(false)
    tide=Lagoon.clamp(Math.round(t),0,Lagoon.end)
    refresh()
}
$('tide').oninput=e=>go(+e.target.value)
$('number').onchange=e=>go(+e.target.value)
$('number').onkeydown=e=>{
    if(e.key==='Enter')e.target.blur()
}
$('next').onclick=()=>go(tide+1)
$('back').onclick=()=>go(tide-1)
$('equal').onclick=()=>{
    credit=false
    go(tide)
}
$('memory').onclick=()=>{
    credit=true
    go(tide)
}
function shift(n){
    pod=(pod+n+12)%12
    go(tide)
}
$('left').onclick=()=>shift(-1)
$('right').onclick=()=>shift(1)
function rebuild(t){
    a=Lagoon.run(seed,false,incoming,need,adapt)
    b=Lagoon.run(seed,true,incoming,need,adapt)
    show('need',need+' pulls')
    show('incoming',incoming+' visitors')
    go(t)
}
$('learn').onclick=()=>{
    adapt=!adapt
    rebuild(tide)
}
$('need').onclick=()=>{
    need=need===4?2:need+1
    rebuild(tide)
}
$('incoming').onclick=()=>{
    incoming=(incoming+24)%72
    rebuild(tide)
}
$('new').onclick=()=>{
    seed++
    rebuild(0)
    camera('wide')
}
$('reset').onclick=()=>{
    seed=41
    need=3
    incoming=24
    adapt=true
    credit=false
    pod=4
    seat=0
    speed=4
    show('speed','4×')
    rebuild(0)
    camera('wide')
}
$('arrival').onclick=()=>go(61)
$('finish').onclick=()=>go(300)
$('find').onclick=()=>{
    const f=historyNow().find(q=>q.tide>60&&q.open<12)
    if(!f){
        play(false)
        show('mode','Every shell opened after tide 60')
        return
    }
    pod=f.pods.findIndex(p=>!p.open)
    seat=0
    go(f.tide)
    camera('shell')
}
$('play').onclick=()=>{
    if(!playing&&tide===300)go(0)
    play(!playing)
}
$('speed').onclick=()=>{
    speed=speed===4?12:speed===12?1:4
    show('speed',speed+'×')
}
$('notes').onclick=()=>$('about').showModal()
$('csv').onclick=()=>{
    const rows=['seed,need,incoming,learn,memory,tide,residents,visitors,pulls,open,births,deaths']
    for(const h of [a,b])for(const f of h)rows.push([
        seed,need,incoming,+adapt,Number(h===b),f.tide,f.residents,
        f.guests,f.hands,f.open,f.born,f.lost].join(','))
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}))
    link.download='Lagoon-'+seed+'.csv'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
function loop(ms){
    const delta=Math.min(.25,(ms-(then??ms))/1000)
    then=ms
    if(playing){
        carry+=delta*speed
        if(carry>=1){
            tide=Math.min(300,tide+Math.floor(carry))
            carry%=1
            if(tide===300)play(false)
            refresh()
        }
    }
    reef.draw(ms)
    requestAnimationFrame(loop)
}
$('reset').click()
requestAnimationFrame(loop)
