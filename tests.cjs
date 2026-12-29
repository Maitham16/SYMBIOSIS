const test=require('node:test')
const assert=require('node:assert/strict')
const E=require('./lagoon.js')
const equal=E.run(),memory=E.run(41,true)
test('both branches share the complete training history',()=>{
    assert.deepEqual(E.run(),equal)
    assert.equal(equal.length,301)
    assert.deepEqual(equal.slice(0,61),memory.slice(0,61))
    assert.ok(!memory[60].memory&&memory[61].memory)
    assert.ok(equal.every(f=>!f.memory))
})
test('arrivals replace residents without adding seats',()=>{
    const f=equal[61]
    assert.equal(f.replaced,24)
    assert.equal(f.residents,72)
    assert.equal(f.guests,24)
    assert.equal(f.alive,96)
    assert.equal(f.hands,62)
    assert.equal(f.open,11)
    assert.equal(E.run(41,false,0)[61].replaced,0)
})
test('each shell has one vote per living crab and conserves food',()=>{
    for(const h of [equal,memory])for(const f of h.slice(1)){
        let hands=0
        for(const p of f.pods){
            const group=f.slots.slice(p.index*8,p.index*8+8).filter(Boolean)
            const pulls=group.filter(c=>c.action==='Pull').length
            assert.equal(p.hands,pulls)
            assert.equal(p.present,group.length)
            assert.equal(p.open,pulls>=3)
            assert.equal(p.food,p.open?17:0)
            assert.ok(Math.abs(group.reduce((sum,c)=>sum+c.gain,0)-p.food)<1e-8)
            assert.ok(Math.abs(p.food-p.paid)<1e-8)
            hands+=pulls
        }
        assert.equal(hands,f.hands)
    }
})
test('every life is accounted for and visitors never help',()=>{
    for(const h of [equal,memory])for(const f of h){
        const all=f.slots.filter(Boolean)
        assert.equal(all.length,f.guests+f.residents)
        assert.equal(96+f.born-f.lost,f.alive)
        assert.equal(new Set(all.map(c=>c.id)).size,all.length)
        for(const c of all){
            assert.ok(c.energy<=22&&Number.isFinite(c.energy))
            assert.ok(c.credit>=0&&c.credit<=1)
            assert.ok(!c.guest||c.action==='Wait')
            assert.ok(c.parent<c.id)
        }
    }
})
test('credit changes allocation at shell five using past contributions',()=>{
    assert.equal(equal[61].pods[4].hands,2)
    assert.equal(equal[62].pods[4].hands,4)
    for(const j of [32,36])assert.equal(equal[62].slots[j].gain,17/8)
    const visitor=memory[62].slots[32],resident=memory[62].slots[36]
    assert.ok(visitor.guest&&!resident.guest)
    assert.equal(visitor.gain.toFixed(2),'1.49')
    assert.equal(resident.gain.toFixed(2),'3.30')
})
test('the frozen policy stays at even odds and changes the outcome',()=>{
    const frozen=E.run(41,false,24,3,false)
    assert.equal(frozen[1].hands,equal[1].hands)
    assert.ok(frozen.every(f=>f.slots.every(c=>!c||c.skill===0)))
    assert.equal(E.average(frozen,51,60),9.2)
    assert.equal(E.average(equal,51,60),12)
})
test('three required pulls can produce a collapse and a surviving replay',()=>{
    assert.equal(equal.find(f=>!f.alive).tide,226)
    assert.equal(equal.find(f=>f.guests>f.residents).tide,94)
    assert.equal(memory.find(f=>f.tide>61&&!f.guests).tide,85)
    assert.equal(memory.at(-1).residents,96)
})
test('two pulls allow coexistence on the same seed',()=>{
    const h=E.run(41,false,24,2)
    assert.ok(h.slice(1).every(f=>f.pods.every(p=>p.open===(p.hands>=2))))
    assert.equal(h.at(-1).guests,44)
    assert.equal(h.at(-1).residents,52)
})
test('new lagoons change the outcome reproducibly',()=>{
    const h=E.run(42)
    assert.equal(h.find(f=>!f.alive).tide,265)
    assert.notEqual(h[1].hands,equal[1].hands)
})
