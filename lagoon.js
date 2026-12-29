const Lagoon=(()=>{
    const shells=12,seats=8,count=shells*seats
    const training=60,end=300
    const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
    const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
    function stream(seed){
        let s=seed>>>0
        return ()=>{
            s=(Math.imul(1664525,s)+1013904223)>>>0
            return s/4294967296
        }
    }
    function shuffle(items,r){
        const copy=items.slice()
        for(let i=copy.length-1;i>0;i--){
            const j=Math.floor(r()*(i+1))
            ;[copy[i],copy[j]]=[copy[j],copy[i]]
        }
        return copy
    }
    function crab(id,guest=false){
        return {id,guest,energy:12,age:0,
            skill:0,credit:.5,pulls:0,meals:0,
            action:'Ready',gain:0,parent:0}
    }
    function decides(c,r){
        if(c.guest)return false
        const chance=.04+.92/(1+Math.exp(-c.skill))
        return r()<chance
    }
    function learn(c,helped,hands,need){
        if(c.guest)return
        const opened=hands>=need
        let lesson=helped?(opened?.45:-.14):0
        if(!helped&&hands===need-1)lesson=.8
        if(!helped&&opened)lesson=-.25
        c.skill=clamp(.91*c.skill+lesson,-3.6,3.6)
    }
    function begin(seed,need,incoming,adapt){
        return {seed,need,incoming,adapt,tide:0,
            serial:count,slots:list(count,i=>crab(i+1)),
            born:0,lost:0,replaced:0}
    }
    function invade(s){
        const places=list(count,i=>i).filter(i=>s.slots[i])
        const order=shuffle(places,stream(71003+s.seed))
        for(const i of order.slice(0,s.incoming)){
            const old=s.slots[i]
            const newcomer=crab(++s.serial,true)
            newcomer.energy=old.energy
            s.slots[i]=newcomer
            s.replaced++
        }
    }
    function meal(s,index,memory,r){
        const start=index*seats
        const group=s.slots.slice(start,start+seats).filter(Boolean)
        const votes=group.map(c=>decides(c,r))
        const hands=votes.filter(Boolean).length
        const open=hands>=s.need
        const food=open?17:0
        let paid=0
        const weights=group.map(c=>memory?.12+.88*c.credit:1)
        const total=weights.reduce((a,b)=>a+b,0)
        group.forEach((c,i)=>{
            const pull=votes[i]
            const part=food*weights[i]/total
            c.gain=part
            paid+=part
            c.action=pull?'Pull':'Wait'
            c.energy=Math.min(22,c.energy+part-1.42-(pull?.48:0))
            c.age++
            if(pull)c.pulls++
            if(open)c.meals++
            c.credit=.75*c.credit+.25*Number(pull)
            if(s.adapt)learn(c,pull,hands,s.need)
        })
        return {index,open,hands,food,paid,present:group.length}
    }
    function turnover(s,r){
        const vacant=[]
        s.slots.forEach((c,i)=>{
            if(c&&c.energy<=0){
                s.lost++
                s.slots[i]=null
            }
            if(!s.slots[i])vacant.push(i)
        })
        for(const i of shuffle(vacant,r)){
            const pool=s.slots.filter(c=>c&&c.energy>=16)
            if(!pool.length)break
            const sum=pool.reduce((a,c)=>a+c.energy,0)
            let ticket=r()*sum
            const parent=pool.find(c=>(ticket-=c.energy)<=0)||pool.at(-1)
            const child=crab(++s.serial,parent.guest)
            child.parent=parent.id
            child.energy=parent.energy*=.5
            child.skill=parent.skill*.5
            s.slots[i]=child
            s.born++
        }
    }
    function mix(s,r){
        const order=shuffle(list(count,i=>i),r)
        for(let j=0;j<16;j+=2){
            const a=order[j],b=order[j+1]
            ;[s.slots[a],s.slots[b]]=[s.slots[b],s.slots[a]]
        }
    }
    function age(s,r){
        s.slots.forEach(c=>{
            if(c&&c.age>=36&&r()<.08)c.energy=0
        })
    }
    function tick(s,remember){
        const t=++s.tide
        if(t===training+1)invade(s)
        if(t%4===0)mix(s,stream(s.seed+t*7421))
        const memory=remember&&t>training
        const pods=list(shells,i=>meal(s,i,memory,
            stream(s.seed*539+t*7919+i*3851)))
        const result=snapshot(s,pods,memory)
        const r=stream(s.seed*331+t*9931)
        age(s,r)
        turnover(s,r)
        return result
    }
    function snapshot(s,pods,memory){
        const slots=s.slots.map(c=>c?{...c}:null)
        const all=slots.filter(Boolean)
        const guests=all.filter(c=>c.guest).length
        const open=pods.filter(p=>p.open).length
        return {tide:s.tide,slots,pods,memory,guests,open,
            hands:pods.reduce((a,p)=>a+p.hands,0),
            residents:all.length-guests,alive:all.length,
            born:s.born,lost:s.lost,replaced:s.replaced}
    }
    function run(seed=41,remember=false,incoming=24,need=3,adapt=true){
        const s=begin(seed,need,incoming,adapt)
        const pods=list(shells,index=>({index,open:false,
            hands:0,food:0,paid:0,present:seats}))
        const frames=[snapshot(s,pods,false)]
        while(s.tide<end)frames.push(tick(s,remember))
        return frames
    }
    function average(history,start,stop){
        const cut=history.slice(start,stop+1)
        return cut.reduce((n,f)=>n+f.open,0)/cut.length
    }
    return {shells,seats,count,training,end,clamp,stream,run,average}
})()
if(typeof module!=='undefined')module.exports=Lagoon
