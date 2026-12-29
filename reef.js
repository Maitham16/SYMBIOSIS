function Reef(canvas,pick){
    const T=THREE,sea=new T.Scene()
    const cam=new T.PerspectiveCamera(36,1,.025,120)
    const gl=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
    gl.setPixelRatio(Math.min(2,devicePixelRatio))
    sea.background=new T.Color(0x9fe0e0)
    const sky=new T.HemisphereLight(0xfff8ed,0xacc5df,1.68)
    const sun=new T.DirectionalLight(0xffead5,2.1)
    sun.position.set(-11,22,10)
    sea.add(sky,sun)
    gl.shadowMap.enabled=true
    gl.shadowMap.type=T.PCFShadowMap
    gl.shadowMap.autoUpdate=false
    sun.castShadow=true
    sun.shadow.mapSize.set(2048,2048)
    Object.assign(sun.shadow.camera,{left:-14,right:14,top:13,bottom:-13,near:1,far:48})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias=.012
    sun.shadow.bias=-.00015
    const ball=new T.SphereGeometry(1,14,9)
    const stone=new T.IcosahedronGeometry(1,0)
    const disc=new T.CylinderGeometry(1,1,1,32)
    const ring=new T.TorusGeometry(1,.012,6,56)
    const matte=new T.MeshLambertMaterial()
    const light=new T.MeshBasicMaterial()
    const batches=[]
    function pool(shape,size,casts=true,material=matte){
        const m=new T.InstancedMesh(shape,material,size)
        m.castShadow=m.receiveShadow=casts
        m.frustumCulled=false
        m.count=0
        sea.add(m)
        batches.push(m)
        return m
    }
    const obj=new T.Object3D(),color=new T.Color()
    function add(m,c,x,y,z,w,h,d,yaw=0,tilt=0,roll=0){
        obj.position.set(x,y,z)
        obj.rotation.set(tilt,yaw,roll,'YXZ')
        obj.scale.set(w,h,d)
        obj.updateMatrix()
        m.setMatrixAt(m.count,obj.matrix)
        m.setColorAt(m.count++,color.set(c))
    }
    const shiny=new T.MeshPhongMaterial({shininess:92})
    const parts=pool(ball,3400),glass=pool(ball,900,true,shiny)
    const rocks=pool(stone,650),sand=pool(disc,40)
    const bands=pool(ring,32,false,light)
    const glints=pool(stone,520,false,light)
    const seaFloor=pool(disc,2,false)
    const tau=Math.PI*2
    function island(i){
        const row=Math.floor(i/4)
        return [(i%4-1.5)*5.35+(row%2-.5)*.49,(row-1)*5.1]
    }
    function beach(i,selected){
        const [x,z]=island(i)
        add(sand,0xc98356,x,-.29,z,2.33,.45,2.33)
        add(sand,0xffd692,x,-.112,z,2.26,.224,2.26)
        add(bands,selected?0xffef58:0x9eeadc,x,-.145,z,2.4,2.4,2.4,0,Math.PI/2)
        const r=Lagoon.stream(621+i*1253)
        for(let j=0;j<28;j++){
            const a=r()*tau,k=1.94+r()*.29,w=.04+r()*.13
            add(rocks,j%4?0xdb995f:0xfff1c8,x+Math.sin(a)*k,.018,
                z+Math.cos(a)*k,w,w*.64,w*.83,a)
        }
    }
    function clam(i,open){
        const [x,z]=island(i)
        const angle=open?1.27:.11
        add(parts,0xb36a96,x,.127,z,.69,.19,.59)
        add(parts,0xffc7ba,x,.216,z,.66,.135,.58)
        if(open)add(glass,0xffae22,x,.466,z+.087,.243,.243,.243)
        for(let j=-3;j<=3;j++){
            const w=.54-.026*j*j
            const h=.306+Math.sin(angle)*w
            const v=-.45+Math.cos(angle)*w
            add(parts,j%2?0xfd9996:0xffd5bf,x+.17*j,h,z+v,
                .161,.148,w,0,-angle)
        }
    }
    function spot(index,c){
        const [x,z]=island(Math.floor(index/8))
        const a=index%8*tau/8
        const reach=c.action==='Pull'?1.32:1.65
        return [x+Math.sin(a)*reach,z+Math.cos(a)*reach,a+Math.PI]
    }
    function animal(index,c,selected){
        const [x,z,yaw]=spot(index,c)
        const red=c.guest?0x7331b8:0xde3c32
        const pink=c.guest?0xc482fa:0xff7451
        const co=Math.cos(yaw),si=Math.sin(yaw)
        const part=(m,col,u,y,v,w,h,d,turn=0,tilt=0)=>
            add(m,col,x+co*u+si*v,y,z-si*u+co*v,w,h,d,yaw+turn,tilt)
        if(selected)part(bands,0x077366,0,.026,0,.49,.49,.49,0,Math.PI/2)
        part(parts,0xffcda3,0,.179,0,.288,.127,.22)
        part(parts,red,0,.265,0,.352,.198,.279)
        for(const s of [-1,1]){
            for(let j=-1;j<=1;j++){
                part(parts,red,.287*s,.101,.125*j,.064,.11,.157,s*1.14-j*s*.52,.31)
            }
            part(parts,pink,.141*s,.439,.104,.052,.149,.061)
            part(glass,0xfff5dc,.141*s,.537,.143,.115,.123,.114)
            part(glass,0x251936,.141*s,.553,.226,.069,.081,.055)
            part(glass,0xffffff,.141*s-.019,.583,.272,.023,.023,.023)
            const pull=c.action==='Pull'
            const f=pull?.552:.316
            part(parts,red,.235*s,.207,f*.58,.078,.073,f*.58)
            part(parts,pink,.235*s,.248,f,.137,.132,.146)
            part(parts,pink,.179*s,.33,f+.079,.057,.086,.091,0,.54)
        }
    }
    let frame,chosen=4,seat=0
    function set(f,id,index){
        frame=f
        chosen=id
        seat=index
        for(const m of batches)m.count=0
        add(seaFloor,0x159da7,0,-.42,0,50,.44,50)
        for(const p of frame.pods){
            beach(p.index,p.index===id)
            clam(p.index,p.open)
        }
        frame.slots.forEach((c,j)=>{
            if(c)animal(j,c,j===id*8+index)
        })
        for(const m of batches){
            m.instanceMatrix.needsUpdate=true
            if(m.instanceColor)m.instanceColor.needsUpdate=true
        }
        gl.shadowMap.needsUpdate=true
    }
    function sparkle(t){
        glints.count=0
        const r=Lagoon.stream(31410)
        for(let i=0;i<470;i++){
            const a=t*.0015+r()*tau
            add(glints,i%2?0x51c4bf:0x75d4d0,r()*36-18+Math.cos(a)*.16,
                -.192,r()*27-13.5,.117+.092*Math.sin(a),.002,.021)
        }
        glints.instanceMatrix.needsUpdate=true
    }
    let pose
    function view(name){
        const [x,z]=island(chosen)
        const i=chosen*8+seat,c=frame.slots[i]
        pose=[0,0,0,31,.036,1.09]
        if(name==='map')pose=[0,0,0,29,0,1.564]
        if(name==='shell')pose=[x,.13,z,7.55,.13,.924]
        if(name==='crab'&&c){
            const [a,b,yaw]=spot(i,c)
            pose=[a,.321,b,2.32,yaw+.48,.296]
        }
    }
    function draw(ms){
        const w=canvas.clientWidth,h=canvas.clientHeight
        if(!h||!w)return
        const ratio=gl.getPixelRatio()
        if(Math.abs(canvas.width-w*ratio)>1||Math.abs(canvas.height-h*ratio)>1)
            gl.setSize(w,h,false)
        cam.aspect=w/h
        cam.updateProjectionMatrix()
        const [x,y,z,d,a,b]=pose
        const r=d*Math.max(1,(d>15?1.31:1)/cam.aspect)
        const k=r*Math.cos(b)
        cam.position.set(x+k*Math.sin(a),y+r*Math.sin(b),z+k*Math.cos(a))
        cam.lookAt(x,y,z)
        sparkle(ms)
        gl.render(sea,cam)
    }
    let drag
    canvas.onpointerdown=e=>{
        canvas.setPointerCapture(e.pointerId)
        drag={x:e.clientX,y:e.clientY,a:pose[4],b:pose[5]}
    }
    canvas.onpointermove=e=>{
        if(!drag)return
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y
        if(Math.hypot(dx,dy)>4)drag.moved=true
        pose[4]=drag.a-dx*.006
        pose[5]=Lagoon.clamp(drag.b+dy*.004,.12,1.565)
    }
    canvas.onpointerup=e=>{
        const moved=drag?.moved
        drag=null
        if(moved)return
        const ray=new T.Raycaster()
        ray.setFromCamera({x:e.offsetX/canvas.clientWidth*2-1,
            y:1-2*e.offsetY/canvas.clientHeight},cam)
        const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
        if(!p)return
        for(let i=0;i<12;i++){
            const [x,z]=island(i)
            const a=p.x-x,b=p.z-z
            if(Math.hypot(a,b)<2.28){
                const k=(8+Math.round(Math.atan2(a,b)*8/tau))%8
                pick(i,k)
                break
            }
        }
    }
    canvas.onpointercancel=()=>drag=null
    canvas.onwheel=e=>{
        e.preventDefault()
        pose[3]=Lagoon.clamp(pose[3]*Math.exp(e.deltaY*.001),1.71,62)
    }
    return {set,view,draw}
}
