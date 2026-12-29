const E=require('./lagoon.js')
const t=Number(process.argv[2]||1)
for(const learn of [true,false]){
    const f=E.run(41,false,24,3,learn)[t]
    const bad=f.pods.filter(p=>p.open!==(p.hands>=3))
    console.log(learn?'Learning':'Frozen','tide',t)
    console.log('Pulls',f.hands,'open',f.open,'errors',bad.length)
    console.log('Residents',f.residents,'visitors',f.guests)
}
