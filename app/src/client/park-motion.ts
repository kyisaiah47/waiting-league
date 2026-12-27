export type Pal={id:string,src:string,flip?:boolean,x:number,y:number,h:number,rig?:Record<string,[number,number]>}
type Door={x:number,y:number,w:number,h:number}
type Point=[number,number]
type Trip={kind:'home'|'back'|'new',start:number,run:number,end:number,resolve?:()=>void}
type Actor={p:Pal,seed:number,mesh:Float32Array,trip?:Trip,away?:boolean,cheer:number,slide:number}
const clamp=(x:number)=>Math.max(0,Math.min(1,x))
const ease=(x:number)=>{x=clamp(x);return x*x*(3-2*x)}
const pulse=(x:number)=>Math.sin(Math.PI*clamp(x))**2
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const cols=22,rows=24,count=(cols+1)*(rows+1),stride=11

// Bind once in source pixels. Nearby bones compete for influence at the paws.
function bind(p:Pal){
  const get=(key:string,x:number,y:number):Point=>p.rig?.[key]??[x,y]
  const [nx,ny]=get('neck',190,183),[mx,my]=get('nose',nx,125)
  const [lx,ly]=get('left_eye',mx+30,my-25),[rx,ry]=get('right_eye',mx-30,my-25)
  const tx=nx>190?92:288
  const tail=[get('tail_bottom',tx,225),get('tail_middle',tx,173),get('tail_top',tx,125)]
  const ears:Point[][]=[],legs:Point[][]=[]
  for(const side of ['left','right']){
    const s=side==='left'?1:-1
    ears.push([get(side+'_ear_bottom',nx+s*48,100),get(side+'_ear_middle',nx+s*60,70),get(side+'_ear_top',nx+s*70,45)])
    for(const part of ['front','back']){
      const key=side+'_'+part+'_',x=190+s*(part==='front'?46:94)
      legs.push([get(key+'elbow',x,271),get(key+'knee',x,333),get(key+'paw',x,380)])
    }
  }
  const m=new Float32Array(count*stride)
  for(let i=0;i<count;i++){
    const k=i*stride,x=i%(cols+1)*380/cols,y=Math.floor(i/(cols+1))*400/rows
    const dist=([a,b]:Point)=>Math.hypot(x-a,y-b)
    function bone(points:Point[],width:number){
      let w=0
      for(let j=0;j<2;j++){
        const [a,b]=points[j],dx=points[j+1][0]-a,dy=points[j+1][1]-b
        const t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1))
        const d=((x-a-t*dx)**2+(y-b-t*dy)**2)/width**2
        w=Math.max(w,Math.exp(-d)*(.15+.425*(j+t)))
      }
      return w
    }
    m[k]=x;m[k+1]=y
    const head=ease((ny+55-y)/95)*ease((174-Math.abs(x-(lx+rx+mx)/3))/73)
    m[k+2]=head*(y-ny);m[k+3]=head*(x-nx)
    m[k+4]=bone(ears[0],38)-bone(ears[1],38)
    const wag=bone(tail,40)
    m[k+5]=wag*(tail[0][1]-y);m[k+6]=wag*(x-tail[0][0])
    let sum=.012,phase=0,bend=0
    for(let j=0;j<4;j++){
      const leg=legs[j],w=(bone(leg,33)+.35*Math.exp(-((dist(leg[2])/39)**2)))**2
      sum+=w;phase+=w*(j===0||j===3?1:-1)
      bend+=w*Math.exp(-((dist(leg[1])/45)**2))
    }
    m[k+7]=phase/sum;m[k+8]=1-.012/sum;m[k+9]=bend/sum
    m[k+10]=head*ease((ny-y)/Math.max(45,ny-(ly+ry)/2))
  }
  return m
}

function renderer(canvas:HTMLCanvasElement){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false})
  const ctx=gl?null:canvas.getContext('2d')
  const vertices=new Float32Array(count*4),indices:number[]=[]
  for(let i=0;i<count;i++){
    vertices[i*4+2]=i%(cols+1)/cols;vertices[i*4+3]=Math.floor(i/(cols+1))/rows
    const n=i+cols+1
    if(n<count&&i%(cols+1)<cols)indices.push(i,n,i+1,n,n+1,i+1)
  }
  const textures=new Map<TexImageSource,WebGLTexture>()
  let opacity:WebGLUniformLocation|null=null
  if(gl){
    const program=gl.createProgram()!
    function shader(type:number,src:string){
      const s=gl!.createShader(type)!
      gl!.shaderSource(s,src);gl!.compileShader(s);gl!.attachShader(program,s);gl!.deleteShader(s)
    }
    shader(gl.VERTEX_SHADER,'attribute vec4 a; varying vec2 uv; void main(){gl_Position=vec4(a.xy,0.,1.);uv=a.zw;}')
    shader(gl.FRAGMENT_SHADER,'precision mediump float; varying vec2 uv; uniform sampler2D pic; uniform float alpha; void main(){gl_FragColor=texture2D(pic,uv)*alpha;}')
    gl.linkProgram(program);gl.useProgram(program)
    opacity=gl.getUniformLocation(program,'alpha')
    const a=gl.getAttribLocation(program,'a')
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  }
  let W=1,H=1
  return {
    clear(w:number,h:number){
      W=w;H=h
      if(gl){gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT)}
      if(ctx){ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);ctx.clearRect(0,0,w,h)}
    },
    release(img:HTMLImageElement){gl?.deleteTexture(textures.get(img)??null);textures.delete(img)},
    draw(img:HTMLImageElement|HTMLCanvasElement,x:number,y:number,w:number,h:number,alpha:number,
         mesh?:Float32Array,tilt=0,ear=0,wag=0,look=0,stretch=0,step=0,lift=0,dx=0,dy=0){
      if(alpha<=0)return
      if(ctx){
        ctx.save();ctx.translate(x,y);ctx.scale(w/380,h/400);ctx.globalAlpha=alpha
        if(!mesh)ctx.drawImage(img,-190,-400,380,400)
        else for(let i=0;i<40;i++){
          const t=i/40
          ctx.drawImage(img,0,i*10,380,11,-190+tilt*150*(1-t)+step*dx*t**5,400*(t-1)*(1+stretch),380,11*(1+stretch))
        }
        ctx.restore();return
      }
      if(!gl)return
      let tex=textures.get(img)
      if(!tex){
        tex=gl.createTexture()!;textures.set(img,tex);gl.bindTexture(gl.TEXTURE_2D,tex)
        for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
      }else gl.bindTexture(gl.TEXTURE_2D,tex)
      for(let i=0;i<count;i++){
        const j=i*4,k=i*stride,m=mesh
        let X=vertices[j+2]*380-190,Y=vertices[j+3]*400-400
        if(m){
          const strideX=step*m[k+7],up=Math.max(0,lift*m[k+7])
          X+=-tilt*m[k+2]+ear*m[k+4]+wag*m[k+5]+look*m[k+10]+dx*(strideX-up*m[k+9]*.33)
          Y+=stretch*Y+tilt*m[k+3]-ear*Math.abs(m[k+4])*.6+wag*m[k+6]+dy*strideX-up
        }
        vertices[j]=(x+X*w/380)*2/W-1;vertices[j+1]=1-(y+Y*h/400)*2/H
      }
      gl.uniform1f(opacity,alpha)
      gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STREAM_DRAW)
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
    }
  }
}

function doorway(c:CanvasRenderingContext2D,d:Door,a:number){
  if(!a)return
  c.save();c.translate(d.x,d.y);c.scale(d.w/60,d.h/100)
  const edge=60*Math.cos(a*1.48),depth=16*a
  const light=c.createLinearGradient(0,0,0,100)
  light.addColorStop(0,'#ce6924');light.addColorStop(.6,'#ffcf61');light.addColorStop(1,'#fffcc1')
  c.fillStyle=light;c.fillRect(0,0,60,100)
  const spill=c.createLinearGradient(0,100,0,172)
  spill.addColorStop(0,'#fffcc8');spill.addColorStop(1,'#fff29200')
  c.fillStyle=spill;c.beginPath();c.moveTo(edge,100);c.lineTo(60,100);c.lineTo(145,172);c.lineTo(edge-15,172);c.fill()
  c.transform(edge/60,-depth/60,0,1+2*depth/100,0,0)
  c.fillStyle='#ffcc30';c.strokeStyle='#bb741e';c.lineWidth=2
  c.fillRect(0,0,60,100);c.strokeRect(0,0,60,100)
  for(const x of [6,33])for(const y of [8,56])c.strokeRect(x,y,21,36)
  c.fillStyle='#865221';c.beginPath();c.arc(54,50,3,0,7);c.fill();c.restore()
}

export function createPark(host:HTMLElement,opts:{door:Door,reduced:boolean}){
  const old=host.style.position,adjust=getComputedStyle(host).position==='static'
  if(adjust)host.style.position='relative'
  function layer(){
    const c=document.createElement('canvas')
    c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
    c.setAttribute('aria-hidden','true');host.appendChild(c);return c
  }
  const light=layer(),canvas=layer(),c=light.getContext('2d')!
  const shadow=document.createElement('canvas');shadow.width=shadow.height=96
  const s=shadow.getContext('2d')!,grad=s.createRadialGradient(48,48,0,48,48,48)
  grad.addColorStop(0,'#393416aa');grad.addColorStop(.62,'#47381665');grad.addColorStop(1,'#44300200')
  s.fillStyle=grad;s.fillRect(0,0,96,96)
  let view=renderer(canvas),door=opts.door,W=0,H=0,lastDoor=-1
  let frame=0,clock=0,last=-1,visible=false,lost=false,dead=false,initial=true
  const actors=new Map<string,Actor>(),images=new Map<string,HTMLImageElement>()
  let slots:(Pal|null)[]=[]
  const closing=new Set<()=>void>()
  function wake(){
    if(dead||lost||!visible||document.hidden||!W||!H){
      cancelAnimationFrame(frame);frame=0;last=-1
    }else if(!frame)frame=requestAnimationFrame(render)
  }
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()})
  observer.observe(host);document.addEventListener('visibilitychange',wake)
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;wake()})
  canvas.addEventListener('webglcontextrestored',()=>{view=renderer(canvas);lost=false;wake()})
  function resize(){
    W=host.clientWidth;H=host.clientHeight
    const r=Math.min(2,devicePixelRatio)
    for(const el of [canvas,light]){el.width=Math.round(W*r);el.height=Math.round(H*r)}
    c.setTransform(r,0,0,r,0,0);lastDoor=-1;wake()
  }
  resize()
  function update(p:Pal){
    let a=actors.get(p.id)
    if(!a){
      let seed=.37
      for(const ch of p.id)seed=(seed*31+ch.charCodeAt(0)*.618034)%1
      a={p,mesh:bind(p),seed,cheer:-100,slide:0};actors.set(p.id,a)
    }else{
      if(a.p.rig!==p.rig)a.mesh=bind(p)
      // A neighbour changed, so shuffle over instead of jumping.
      if(!initial&&a.p.h===p.h&&!a.trip)a.slide+=a.p.x-p.x
      a.p=p
    }
    if(!images.has(p.src)){
      const img=new Image();images.set(p.src,img);img.onload=wake;img.src=p.src
    }
    return a
  }
  function travel(a:Actor,kind:Trip['kind'],resolve?:()=>void){
    a.trip?.resolve?.();a.away=false
    const p=a.p,run=opts.reduced?0:Math.min(3,.85+Math.hypot(p.x-door.x,p.y-door.y)/Math.max(160,3*p.h))
    const end=opts.reduced ? .86:run+(kind==='home'?1.46:kind==='back'?.65:.25)
    // Reserve the threshold through the look back and fade. Trips still overlap.
    let start=clock
    if(kind==='home'&&!opts.reduced){
      for(const b of actors.values()){
        const t=b.trip
        if(b!==a&&t?.kind==='home')start=Math.max(start,t.start+t.run+.84-run)
      }
    }
    a.trip={kind,start,run,end,resolve};wake()
  }
  function prune(){
    const keep=new Set(slots.map(p=>p?.id)),used=new Set<string>()
    for(const [id,a] of actors){
      if(!keep.has(id)&&a.trip?.kind!=='home')actors.delete(id)
      else used.add(a.p.src)
    }
    for(const [src,img] of images)if(!used.has(src)){view.release(img);images.delete(src)}
  }
  function render(now:number){
    frame=0
    if(last>=0)clock+=Math.min(.08,(now-last)/1000)
    last=now
    let open=0,active=false,finished=false
    const list=[]
    for(const a of actors.values()){
      if(a.away)continue
      const {p,seed,trip:t}=a,sign=p.flip?-1:1
      let {x,y,h}=p,alpha=1,jump=0,stretch=0,tilt=0,ear=0,wag=0,look=0,step=0,lift=0,dx=0,dy=0
      if(t){
        const time=Math.max(0,clock-t.start),home=t.kind==='home',fresh=t.kind==='new'
        if(time>=t.end){
          a.trip=undefined;a.away=home;if(t.resolve)closing.add(t.resolve);finished=true
          if(home)continue
        }else{
          active=true
          if(!fresh){
            const start=opts.reduced?0:home?t.run-.12:0
            const close=opts.reduced||home?t.end:1.03
            open=Math.max(open,ease((time-start)/.31)*ease((close-time)/.33))
          }
          if(opts.reduced)alpha=ease((home?.56-time:time)/.54)
          else{
            const delay=home?.29:fresh?0:.37,u=clamp((time-delay)/t.run)
            // Short acceleration ramps with a steady middle cadence.
            const ramp=(v:number)=>v<.16?v*v/.32:v-.08
            const q=u<.5?ramp(u)/.84:1-ramp(1-u)/.84
            const destX=door.x+door.w*.55,destY=door.y+door.h
            const farH=Math.max(.01,Math.min(door.h*.76,door.w*1.02,p.h*.78))
            const origin=fresh?(p.x<W/2?-p.h:W+p.h):destX
            const ax=home?p.x:origin,ay=home?p.y:fresh?p.y+p.h*.32:destY
            const bx=home?destX:p.x,by=home?destY:p.y
            // Turn toward the house early so the last stretch clears the back row.
            const arc=fresh?0:-Math.min(57,Math.abs(bx-ax)*.27,Math.abs(by-ay)*.21)
            x=mix(ax,bx,q);y=mix(ay,by,q)-arc*4*q*(1-q)
            h=mix(home?p.h:fresh?p.h*1.06:farH,home?farH:p.h,q)
            const vx=bx-ax,vy=by-ay-4*arc*(1-2*q),dist=Math.hypot(vx,vy)||1
            dx=vx/dist*sign;dy=vy/dist
            const gait=Math.min(1,u/.16,(1-u)/.16)
            const phase=(time-delay)*Math.PI*2*3.35
            const push=home?pulse(time/.27):0
            const sit=(p.rig?.tail_bottom?.[1]??0)>285
            const hop=home&&sit?pulse((time-.21)/.37):0
            const glance=home?pulse((time-delay-t.run+.1)/.63):0
            const enter=home?ease((time-delay-t.run-.45)/.37):fresh?0:1-ease((time-.24)/.35)
            alpha=1-enter;y-=door.h*.19*enter;h*=1-.3*enter
            const swing=Math.sin(phase),contact=Math.cos(phase)
            const reach=Math.min(sit?21:34,dist*400/(h*t.run*.84*21))*gait
            step=-swing*reach;lift=-contact*(sit?19:32)*gait
            jump=hop*.083+gait*(sit?.069:.032)*swing*swing
            stretch=-.096*push+.025*hop+((sit?.057:.011)*swing*swing-.032*contact**2)*gait-.047*pulse((time-delay-t.run)/.23)
            tilt=sign*(.17*glance+.045*swing*gait)-dx*.075*gait
            look=sign*15*glance+dx*11*gait
            wag=(sit?.125:.32)*Math.sin(phase*.64)*gait+.2*glance
            ear=9*(hop-push)+8*gait*Math.sin(phase*2-.7)
          }
        }
      }else if(!opts.reduced){
        a.slide*=.88;x+=a.slide
        const z=clock+seed*41,reaction=clock-a.cheer
        const glad=pulse(reaction/.87),bounce=seed>.46?pulse((reaction-.15)/.38):0
        stretch=.009*Math.sin(z*(1.45+seed*.44))-.055*pulse(reaction/.2)+bounce*.026
        jump=.082*bounce
        tilt=.095*pulse((z%10)/2.2)-.12*glad*sign
        ear=7*pulse(((z+2)%7)/.31)+6*glad
        look=-12*sign*glad+6*pulse(((z+3)%12)/2.5)
        wag=.19*Math.sin(z*11)*pulse((z%6)/1.55)+.27*Math.sin(reaction*16)*glad
      }
      const img=images.get(p.src)
      if(img?.naturalWidth)list.push({img,front:t?.kind==='home'?1:0,x,y,h,sign,alpha,jump,mesh:a.mesh,tilt,ear,wag,look,stretch,step,lift,dx,dy})
    }
    if(finished)prune()
    if(open!==lastDoor){c.clearRect(0,0,W+1,H+1);doorway(c,door,open);lastDoor=open}
    if(!open){for(const done of closing)done();closing.clear()}
    view.clear(W,H)
    // The one going home is the star, so nobody stands in its way.
    list.sort((a,b)=>a.front-b.front||a.y-b.y)
    for(const b of list){
      const {img,x,y,h,sign,alpha,jump,mesh,tilt,ear,wag,look,stretch,step,lift,dx,dy}=b
      view.draw(shadow,x,y+h*.038,h*(.77-jump),h*.128,alpha*(1-jump*4))
      view.draw(img,x,y-h*jump,h*.95*sign,h,alpha,mesh,tilt,ear,wag,look,stretch,step,lift,dx,dy)
    }
    if(active||(!opts.reduced&&list.length))wake()
    else last=-1
  }
  return {
    setSquad(next:(Pal|null)[]){
      next.forEach((p,i)=>{
        if(!p)return
        const known=actors.has(p.id),a=update(p)
        if(!initial&&slots[i]?.id!==p.id&&(!known||a.away))travel(a,'new')
      })
      slots=next.slice();initial=false;prune();wake()
    },
    goHome(id:string):Promise<void>{
      const a=actors.get(id)
      if(dead||!a||a.away)return Promise.resolve()
      if(a.trip?.kind==='home'){
        const t=a.trip,previous=t.resolve
        return new Promise<void>(done=>{t.resolve=()=>{previous?.();done()}})
      }
      for(const b of actors.values())if(b!==a)b.cheer=clock+.28+b.seed*.8
      return new Promise<void>(done=>travel(a,'home',done))
    },
    comeBack(p:Pal){
      const a=update(p)
      if(!slots.some(slot=>slot?.id===p.id)){
        const hole=slots.findIndex(slot=>!slot)
        slots[hole<0?slots.length:hole]=p
      }
      travel(a,'back')
    },
    setDoor(d:Door){door=d;lastDoor=-1;wake()},
    resize,
    destroy(){
      dead=true;wake();observer.disconnect();document.removeEventListener('visibilitychange',wake)
      for(const done of closing)done()
      closing.clear()
      for(const a of actors.values())a.trip?.resolve?.()
      for(const img of images.values()){img.onload=null;view.release(img)}
      images.clear();actors.clear();canvas.remove();light.remove()
      if(adjust)host.style.position=old
    }
  }
}
