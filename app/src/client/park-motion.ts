export type Pal={id:string,src:string,flip?:boolean,x:number,y:number,h:number,trot?:{src:string,z:number,rig:Record<string,[number,number]>},rig?:Record<string,[number,number]>}
type Door={x:number,y:number,w:number,h:number}
type Point=[number,number]
type Trip={kind:'home'|'back'|'new',start:number,run:number,end:number,turn?:Turn|null,resolve?:()=>void}
type Actor={p:Pal,seed:number,mesh:Float32Array,trip?:Trip,away?:boolean,cheer:number,slide:number}
const clamp=(x:number)=>Math.max(0,Math.min(1,x))
const ease=(x:number)=>{x=clamp(x);return x*x*(3-2*x)}
const pulse=(x:number)=>Math.sin(Math.PI*clamp(x))**2
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const cols=22,rows=24,count=(cols+1)*(rows+1),stride=15

// Bind once in source pixels. Nearby bones compete for influence at the paws.
/** A picture still on its way can already know its size, so its size alone is not enough to draw it. */
const loaded=(i?:HTMLImageElement)=>!!i&&i.complete&&i.naturalWidth>0
function bind(p:Pick<Pal,"rig">,running=false){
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
      if(running)m[k+11+[0,3,2,1][j]]=w
      sum+=w;phase+=w*(j===0||j===3?1:-1)
      bend+=w*Math.exp(-((dist(leg[1])/45)**2))
    }
    if(running){
      const strength=ease((y-238)/112)/(sum-.012||1)
      for(let j=11;j<15;j++)m[k+j]*=strength
    }
    m[k+7]=phase/sum;m[k+8]=1-.012/sum;m[k+9]=bend/sum
    m[k+10]=head*ease((ny-y)/Math.max(45,ny-(ly+ry)/2))
  }
  return m
}

type Trot=NonNullable<Pal['trot']>
type Turn={seatPivot:number,standPivot:number,sign:number,z:number,seat:Float32Array,stand:Float32Array,mesh:Float32Array}
type Action={tr:Turn,running:HTMLImageElement,amount:number,blend:number,dip:number,lean:number,feet?:number[]}
type Pose={pivot:number,warp:Float32Array,amount:number,dip:number,lean:number,feet?:number[]}

// Both poses use the same ground origin, looking left. Express the changes
// in each picture's own pixels so the renderer can keep the original UVs.
function landmarks(r:Trot['rig'],scale:number,dir:number){
  function at(key:string):Point{
    const [x,y]=r[key]
    return [(x-190)*scale*dir,(y-400)*scale]
  }
  const pair=(key:string)=>[at('left_'+key),at('right_'+key)].sort((a,b)=>a[0]-b[0])
  const [a,b]=pair('eye')
  return {eye:[(a[0]+b[0])/2,(a[1]+b[1])/2],width:b[0]-a[0],slope:(b[1]-a[1])/(b[0]-a[0]||1),
          nose:at('nose'),neck:at('neck'),paws:pair('front_paw'),rump:at('tail_bottom')}
}

function turn(p:Pal,t:Trot,sign:number):Turn{
  const dir=p.flip?-sign:sign,z=t.z
  const sit=landmarks(p.rig!,1,dir),run=landmarks(t.rig,z,1)
  function field(standing:boolean){
    const a=standing?run:sit,b=standing?sit:run
    const out=new Float32Array(count*3),sx=standing?z:dir,sy=standing?z:1
    const scale=Math.max(-.19,Math.min(.19,b.width/a.width-1)),rot=b.slope-a.slope
    const ex=b.eye[0]-a.eye[0],ey=b.eye[1]-a.eye[1]
    const nx=a.nose[0]-a.eye[0],ny=a.nose[1]-a.eye[1]
    const noseX=b.nose[0]-a.nose[0]-ex-nx*scale+ny*rot
    const noseY=b.nose[1]-a.nose[1]-ey-ny*scale-nx*rot
    const neckX=b.neck[0]-a.neck[0],neckY=b.neck[1]-a.neck[1]
    const [l,r]=a.paws
    for(let i=0;i<count;i++){
      const x=(i%(cols+1)*380/cols-190)*sx,y=(Math.floor(i/(cols+1))*400/rows-400)*sy
      // Keep the skull rigid outside the muzzle. Rotate around the eyes.
      const u=x-a.eye[0],v=y-a.eye[1],radius=Math.hypot(u,v)
      const muzzle=Math.exp(-((u-nx)**2+(v-ny)**2)/800)*ease((v+5)/20)
      const fall=Math.min(1,62/(radius||1))
      const fx=ex+fall*(scale*u-rot*v)+noseX*muzzle
      const fy=ey+fall*(scale*v+rot*u)+noseY*muzzle
      const face=ease((a.neck[1]-y+9)/Math.max(29,a.neck[1]-a.nose[1]+8))
      // The lead paw reaches out while the inside foreleg bears weight.
      const side=ease((x-l[0])/(r[0]-l[0]||1))
      const px=mix(b.paws[0][0]-l[0],b.paws[1][0]-r[0],side)
      const py=mix(b.paws[0][1]-l[1],b.paws[1][1]-r[1],side)
      const floor=ease((y-a.neck[1]-15)/(-a.neck[1]-49))
      let dx=mix(mix(neckX,fx,face),px,floor),dy=mix(mix(neckY,fy,face),py,floor)
      // Shorten the far flank and fold the haunch down on the way in.
      const rear=ease((x-mix(a.neck[0]+27,r[0]+8,floor))/(standing?192:110))
      const rump=standing?(-86-(x-run.rump[0])*.5):Math.max(0,(135-x)*.48)
      dx=mix(dx,rump,rear)
      dy=mix(dy,(standing?1:-1)*(12+98*ease((-y-16)/170)),rear)
      if(!standing){
        // Pull a curled tail on the leading side behind the turning chest.
        const tuck=ease((l[0]-x-10)/135)*floor
        dx+=tuck*100;dy-=tuck*52
      }
      out[count*2+i]=floor*(1-rear)*(side*14+(1-side)*33)/sy
      out[i*2]=dx/sx;out[i*2+1]=dy/sy
    }
    return out
  }
  return {seatPivot:190+sit.eye[0]/dir,standPivot:190+run.eye[0]/z,sign,z,seat:field(false),stand:field(true),mesh:bind(t,true)}
}

type Route=(u:number)=>number[]
// Place successive contacts on the route itself, including depth scaling.
// Hold each diagonal pair on its mark, then swing it to the next mark.
function footwork(route:Route,u:number,cycles:number,t:Trot,sign:number,gait:number){
  const phase=u*cycles,feet:number[]=[]
  const [x,y,h]=route(u),unit=h*t.z/400
  for(let pair=0;pair<2;pair++){
    const center=Math.floor(phase+.5-pair*.5)+pair*.5,f=phase-center
    const swing=ease((Math.abs(f)-.118)/.764)
    const [x1,y1,h1]=route(center/cycles),[x2,y2,h2]=route((center+Math.sign(f))/cycles)
    const du=(mix(x1,x2,swing)-x)*sign/unit,dv=(mix(y1,y2,swing)-y)/unit
    const dh=mix(h1,h2,swing)/h-1
    const up=28*pulse((Math.abs(f)-.118)/.764)
    for(const leg of pair?['right_front','left_back']:['left_front','right_back']){
      const [px,py]=t.rig[leg+'_paw']
      // Retract the two outstretched legs in the painted flight pose.
      const tuck=px<60?27:px>315?-29:0
      const reach=du+dh*(px+tuck-190),advance=dv-26*dh
      const limit=Math.max(1,Math.abs(reach)/39,Math.abs(advance)/31)
      feet.push(reach/limit+tuck*gait,advance/limit+(374-py-up)*gait)
    }
  }
  return feet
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
  let dual:WebGLUniformLocation|null=null,buffer:WebGLFramebuffer|null=null,atlas:WebGLTexture|null=null
  const size=384
  let tile:HTMLCanvasElement|undefined
  let layer=ctx
  if(gl){
    const program=gl.createProgram()!
    function shader(type:number,src:string){
      const s=gl!.createShader(type)!
      gl!.shaderSource(s,src);gl!.compileShader(s);gl!.attachShader(program,s);gl!.deleteShader(s)
    }
    shader(gl.VERTEX_SHADER,'attribute vec4 a; varying vec2 uv; void main(){gl_Position=vec4(a.xy,0.,1.);uv=a.zw;}')
    shader(gl.FRAGMENT_SHADER,`precision mediump float;
      varying vec2 uv;
      uniform sampler2D pic;
      uniform float alpha;
      uniform bool dual;
      void main(){
        if(dual){
          vec2 p=vec2(uv.x*.5,1.-uv.y);
          vec4 a=texture2D(pic,p), b=texture2D(pic,p+vec2(.5,0.));
          // Keep the long overlap on the face, shorter on unmatched outlines.
          float t=mix(alpha,smoothstep(.18,.82,alpha),abs(a.a-b.a));
          gl_FragColor=mix(a,b,t);
        }else gl_FragColor=texture2D(pic,uv)*alpha;
      }`)
    gl.linkProgram(program);gl.useProgram(program)
    dual=gl.getUniformLocation(program,'dual')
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
  // Mix two premultiplied renders once. Source-over fades alone would
  // let the grass shine through even the opaque parts of the animal.
  function paint(alpha:number){
    if(!gl)return
    gl.uniform1f(opacity,alpha)
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STREAM_DRAW)
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
  }
  return {
    overlap(x:number,y:number,h:number,t:number,draw:(standing:boolean)=>void){
      const w=h*1.84,left=x-w/2,top=y-h*1.36
      if(gl){
        if(!buffer){
          buffer=gl.createFramebuffer();atlas=gl.createTexture()
          gl.bindTexture(gl.TEXTURE_2D,atlas)
          for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size*2,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
          gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
          gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,atlas,0)
        }else gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
        const oldW=W,oldH=H
        W=H=w
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.viewport(0,0,size,size);draw(false)
        gl.viewport(size,0,size,size);draw(true)
        W=oldW;H=oldH
        gl.bindFramebuffer(gl.FRAMEBUFFER,null)
        gl.viewport(0,0,canvas.width,canvas.height)
        gl.bindTexture(gl.TEXTURE_2D,atlas);gl.uniform1i(dual,1)
        for(let i=0;i<count;i++){
          vertices[i*4]=(left+w*vertices[i*4+2])*2/W-1
          vertices[i*4+1]=1-(top+w*vertices[i*4+3])*2/H
        }
        paint(t);gl.uniform1i(dual,0)
      }else if(ctx){
        if(!tile){tile=document.createElement('canvas');tile.width=tile.height=size}
        layer=tile.getContext('2d')!
        layer.setTransform(size/w,0,0,size/w,0,0);layer.clearRect(0,0,w,w)
        layer.globalCompositeOperation='lighter'
        layer.globalAlpha=1-t;draw(false)
        layer.globalAlpha=t;draw(true)
        layer=ctx;ctx.drawImage(tile,left,top,w,w)
      }
    },
    clear(w:number,h:number){
      W=w;H=h
      if(gl){gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT)}
      if(ctx){ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);ctx.clearRect(0,0,w,h)}
    },
    release(img:HTMLImageElement){gl?.deleteTexture(textures.get(img)??null);textures.delete(img)},
    draw(img:HTMLImageElement|HTMLCanvasElement,x:number,y:number,w:number,h:number,alpha:number,
         mesh?:Float32Array,tilt=0,ear=0,wag=0,look=0,stretch=0,step=0,lift=0,dx=0,dy=0,pose?:Pose){
      if(alpha<=0)return
      const ctx=layer
      if(ctx){
        ctx.save();ctx.translate(x,y);ctx.scale(w/380,h/400);ctx.globalAlpha*=alpha
        if(!mesh)ctx.drawImage(img,-190,-400,380,400)
        else if(pose){
          // The fallback samples a continuous spine through the same field.
          // Map both strip edges so a rising head cannot open horizontal gaps.
          const col=Math.round(pose.pivot*cols/380)
          let left=0,top=0
          for(let row=0;row<=rows;row++){
            const i=row*(cols+1)+col,v=row/rows
            const torso=1-ease((v*400-210)/174)
            const offset=pose.amount*pose.warp[i*2]+pose.lean*torso+tilt*150*(1-v)
            const drop=pose.amount*pose.warp[i*2+1]+pose.dip*torso
            const next=400*(v-1)+drop
            if(row&&next>top){
              const sy=(row-1)*400/rows
              ctx.drawImage(img,0,sy,380,400/rows+1,(offset+left)*.5-190,top,380,next-top+1)
            }
            left=offset;top=next
          }
        }else for(let i=0;i<40;i++){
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
        // A picture that did not arrive is tried again on the next frame, never drawn as an empty box.
        if(gl.getError()){gl.deleteTexture(tex);textures.delete(img);return}
      }else gl.bindTexture(gl.TEXTURE_2D,tex)
      for(let i=0;i<count;i++){
        const j=i*4,k=i*stride,m=mesh
        let X=vertices[j+2]*380-190,Y=vertices[j+3]*400-400
        if(m){
          const strideX=step*m[k+7],up=Math.max(0,lift*m[k+7])
          X+=-tilt*m[k+2]+ear*m[k+4]+wag*m[k+5]+look*m[k+10]+dx*(strideX-up*m[k+9]*.33)
          if(pose){
            const torso=1-ease((m[k+1]-210)/174)
            X+=pose.amount*pose.warp[i*2]+torso*pose.lean
            Y+=pose.amount*pose.warp[i*2+1]+torso*pose.dip-4*pose.amount*(1-pose.amount)*pose.warp[count*2+i]
            const f=pose.feet
            if(f)for(let j=0;j<4;j++){
              const weight=m[k+11+j]
              X+=weight*f[j*2];Y+=weight*f[j*2+1]
            }
          }
          Y+=stretch*Y+tilt*m[k+3]-ear*Math.abs(m[k+4])*.6+wag*m[k+6]+dy*strideX-up
        }
        vertices[j]=(x+X*w/380)*2/W-1;vertices[j+1]=1-(y+Y*h/400)*2/H
      }
      paint(alpha)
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
  function loadTrot(p:Pal){
    const src=p.trot?.src
    if(src&&!images.has(src)){
      const img=new Image()
      img.fetchPriority='low';img.onload=wake
      images.set(src,img);img.src=src
    }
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
      else {used.add(a.p.src);if(a.p.trot)used.add(a.p.trot.src)}
    }
    for(const [src,img] of images)if(!used.has(src)){img.onload=null;view.release(img);images.delete(src)}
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
      let action:Action|undefined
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
            const progress=(v:number)=>v<.5?ramp(clamp(v))/.84:1-ramp(clamp(1-v))/.84
            const destX=door.x+door.w*.55,destY=door.y+door.h
            const farH=Math.max(.01,Math.min(door.h*.76,door.w*1.02,p.h*.78))
            const origin=fresh?(p.x<W/2?-p.h:W+p.h):destX
            const ax=home?p.x:origin,ay=home?p.y:fresh?p.y+p.h*.32:destY
            const bx=home?destX:p.x,by=home?destY:p.y
            // Turn toward the house early so the last stretch clears the back row.
            const arc=fresh?0:-Math.min(57,Math.abs(bx-ax)*.27,Math.abs(by-ay)*.21)
            const running=p.trot&&images.get(p.trot.src)
            // Commit at launch, never swap pictures halfway down the pitch.
            if(t.turn===undefined&&clock>=t.start&&(home||loaded(running)||time>=.075)){
              const ready=(rig?:Trot['rig'])=>rig&&['left_eye','right_eye','nose','neck','left_front_paw','right_front_paw','tail_bottom'].every(k=>rig[k])
              t.turn=ready(p.rig)&&p.trot&&ready(p.trot.rig)&&p.trot.rig.left_back_paw&&p.trot.rig.right_back_paw&&loaded(running)?turn(p,p.trot,bx>ax?-1:1):null
            }
            const tr=t.turn
            const fromH=home?p.h:fresh?p.h*1.06:farH,toH=home?farH:p.h
            const route=(v:number)=>{
              const f=progress(v),ratio=toH/fromH
              // Roughly constant strides per body length in perspective.
              const q=tr&&Math.abs(ratio-1)>.01?(ratio**f-1)/(ratio-1):f
              return [mix(ax,bx,q),mix(ay,by,q)-arc*4*q*(1-q),mix(fromH,toH,q)]
            }
            const gait=Math.min(1,u/.16,(1-u)/.16)
            const glance=home?pulse((time-delay-t.run+.1)/.63):0
            const enter=home?ease((time-delay-t.run-.45)/.37):fresh?0:1-ease((time-.24)/.35)
            const position=route(u)
            alpha=1-enter
            x=position[0];y=position[1]-door.h*.19*enter;h=position[2]*(1-.3*enter)
            if(tr&&running&&loaded(running)&&p.trot){
              const distance=Math.hypot(bx-ax,by-ay)
              const cycles=Math.max(2.8*t.run,distance/(Math.sqrt(fromH*toH)*tr.z*.68))
              const beats=u*cycles*Math.PI*2
              // Reverse the same crouch on arrival, with a softer settle.
              const rise=home?time:t.run+delay-time+.245
              const amount=ease((rise-.075)/.38)
              const blend=ease((rise-.195)/.14)
              const gather=pulse(rise/.30),drive=pulse((rise-.155)/.34)
              const dip=(home?32:20)*gather-11*drive+gait*(7*Math.cos(2*beats)-4)
              const feet=blend>0&&gait>0?footwork(route,u,cycles,p.trot,tr.sign,gait):undefined
              if(feet&&blend<1)for(let j=0;j<feet.length;j++)feet[j]*=blend
              action={tr,running,amount,blend,dip,lean:-12*gather-6*drive,feet}
              tilt=.17*glance+.032*Math.sin(beats)*gait
              look=17*glance-7*gait
              wag=.17*Math.sin(beats*.65-.9)*gait+.14*glance
              ear=6*gait*Math.sin(2*beats-.85)+5*(drive-gather)
            }else{
              const q=progress(u)
              const vx=bx-ax,vy=by-ay-4*arc*(1-2*q),dist=Math.hypot(vx,vy)||1
              dx=vx/dist*sign;dy=vy/dist
              const phase=(time-delay)*Math.PI*2*3.35
              const push=home?pulse(time/.27):0
              const sit=(p.rig?.tail_bottom?.[1]??0)>285
              const hop=home&&sit?pulse((time-.21)/.37):0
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
      if(img&&loaded(img))list.push({img,action,front:t?.kind==='home'?1:0,x,y,h,sign,alpha,jump,mesh:a.mesh,tilt,ear,wag,look,stretch,step,lift,dx,dy})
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
      const act=b.action
      if(act){
        const {tr,running,amount,blend,dip,lean,feet}=act
        const both=blend>0&&blend<1
        function pose(standing:boolean){
          const z=standing?tr.z:1,dir=standing?tr.sign:sign
          const warp=standing?tr.stand:tr.seat
          view.draw(standing?running:img,both?h*.92:x,both?h*1.36:y,h*.95*dir*z,h*z,alpha,
            standing?tr.mesh:mesh,standing?tilt:0,ear,standing?wag:0,standing?look:0,0,0,0,0,0,
            {pivot:standing?tr.standPivot:tr.seatPivot,warp,amount:standing?1-amount:amount,dip:dip/z,lean:lean*dir*tr.sign/z,feet:standing?feet:undefined})
        }
        if(both)view.overlap(x,y,h,blend,pose)
        else pose(blend===1)
      }else view.draw(img,x,y-h*jump,h*.95*sign,h,alpha,mesh,tilt,ear,wag,look,stretch,step,lift,dx,dy)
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
      for(const p of next)if(p)loadTrot(p)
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
    /** An animal from a friend's squad: runs in from the side, across the pitch and out through the same door. */
    passBy(p:Pal):Promise<void>{
      if(dead||actors.has(p.id))return Promise.resolve()
      const a=update(p);a.away=true;loadTrot(p)
      const pics=[p.src,...(p.trot?[p.trot.src]:[])].map(src=>images.get(src)!)
      return Promise.all(pics.map(i=>i.decode().catch(()=>{}))).then(()=>new Promise<void>(done=>{
        if(dead)return done()
        // The squad may have changed while the pictures loaded.
        actors.set(p.id,a);pics.forEach((i,n)=>images.set(n?p.trot!.src:p.src,i));travel(a,'home',done)
      }))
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
