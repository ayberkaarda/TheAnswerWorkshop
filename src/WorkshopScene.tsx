import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { useReducedMotion } from 'motion/react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Lang } from './content'

type V = [number, number, number]
type Part = { type: 'box' | 'cyl' | 'decal'; p: V; s: V; color: string; rot: V; radius: number; artwork?: string; node?: string }
type Wire = { points: V[]; color: string; radius: number }
type Assembly = { parts: Part[]; wires: Wire[] }
type Props = { animations: boolean; lang: Lang; activeNode: string; running: boolean; onInspect: (node: string) => void }
const navy = '#21394a', dark = '#142c39', blue = '#315fb3', deepBlue = '#234a90', pale = '#e3e8e4', cream = '#fcf1d5', orange = '#f48949'
const eye = new THREE.Vector3(7.2, 6.7, 10.2)
const target = new THREE.Vector3(0, .77, 0)
const direction = eye.clone().sub(target).normalize()
const viewWidth = 7.75
const rotations = { front: [0, 0, 0] as V, top: [-Math.PI / 2, 0, 0] as V, right: [0, Math.PI / 2, 0] as V }
const buildAssembly = (): Assembly => {
  const parts: Part[] = [], wires: Wire[] = []
  let node:string|undefined
  function box(p: V, s: V, color: string, radius = .035, rot: V = [0, 0, 0]) { parts.push({ type: 'box', p, s, color, radius, rot, node }) }
  function cylinder(p: V, radius: number, height: number, color: string, rot: V = [0, 0, 0]) { parts.push({ type: 'cyl', p, s: [radius * 2, height, radius * 2], color, radius: 0, rot, node }) }
  function decal(p: V, w: number, h: number, artwork: string, face: keyof typeof rotations = 'front') { parts.push({ type: 'decal', p, s: [w, h, 0], color: cream, artwork, radius: 0, rot: rotations[face], node }) }
  function screw(x: number, y: number, z: number) { cylinder([x,y,z],.038,.012,'#85949a'); box([x,y+.009,z],[.053,.004,.009],navy,.001,[0,.55,0]) }
  function cable(points: V[], color: string, radius: number) { wires.push({ points, color, radius }) }

  // A single metal chassis seats the card reader, inference engine and printer.
  for (const x of [-2.55, 2.55]) for (const z of [-1, 1]) cylinder([x,.04,z],.16,.115,dark)
  box([0,.135,.02],[6.12,.16,2.75],'#657c87',.08)
  box([0,.227,.02],[6.15,.13,2.77],'#c4d2cf',.072)
  for (const x of [-2.91,2.91]) for (const z of [-1.19,1.23]) screw(x,.297,z)
  decal([-2.02,.194,1.408],1.06,.09,'serial')
  for (let i=0;i<6;i++) box([2.15+i*.084,.20,1.409],[.045,.056,.011],i%2===0?navy:orange,.002)

  // The input reader carries removable paper cards with a ruled blue heading.
  node='input'
  box([-2.00,.39,.28],[1.38,.2,1.32],dark,.065)
  box([-2.00,.64,.28],[1.42,.39,1.37],cream,.075)
  box([-2.00,.83,.27],[1.47,.13,1.42],'#d5ddd6',.048)
  box([-2.0,.905,.17],[1.12,.04,.49],navy,.025)
  for (let i = 0; i < 3; i++) {
    const h = .87 + i*.105
    box([-2.04+i*.032,1.01+h*.36,.20-i*.113],[.94,h,.048],i===0?'#fff3ce':'#e6d9ab',.013,[-.13,0,0])
  }
  decal([-2.04,1.33,.232],.81,.62,'question')
  box([-2.0,.626,.978],[1.10,.095,.029],navy,.014)
  for(let i=0;i<3;i++) cylinder([-1.65-i*.105,.765,.978],.026,.018,i===0?orange:blue,[Math.PI/2,0,0])

  // Tall rear source cartridge, with alternating exposed paper edges.
  node='source'
  box([-1.47,.38,-.82],[1.02,.15,.72],deepBlue,.036)
  for (let i=0;i<6;i++) box([-1.47,.50+i*.091,-.82],[1.02,.061,.69],i%2===0?'#e6e3c9':cream,.018)
  box([-1.47,1.04,-.82],[1.09,.09,.77],blue,.028)

  // Cobalt model housing with a recessed CRT and an ivory heat-sink lid.
  node='model'
  box([.05,.41,-.15],[2.13,.19,1.78],dark,.09)
  box([.05,1.04,-.15],[2.19,1.18,1.79],deepBlue,.13)
  box([.05,1.19,-.15],[2.22,1.04,1.82],blue,.11)
  box([.05,1.72,-.15],[2.17,.14,1.78],'#dddcc4',.062)
  box([.05,1.81,-.15],[2.16,.13,1.77],cream,.075)
  box([-.12,1.884,-.35],[1.43,.045,.81],'#96a5a0',.034)
  for(let i=0;i<10;i++) box([-.735+i*.137,1.958,-.35],[.082,.14,.85],'#e2e5d9',.025)
  box([.75,1.895,.14],[.22,.042,.54],navy,.018)
  box([.75,1.94,.115],[.14,.064,.34],orange,.022)
  for(const x of [-.92,1.02]) for(const z of [-.91,.60]) screw(x,1.878,z)
  box([-.15,1.21,.775],[1.51,.66,.08],navy,.06)
  box([-.15,1.21,.827],[1.35,.50,.035],'#102e39',.034)
  decal([-.15,1.21,.849],1.29,.45,'screen')
  for(let i=0;i<2;i++) {
    cylinder([.796,1.38-i*.29,.813],.114,.077,navy,[Math.PI/2,0,0])
    cylinder([.796,1.38-i*.29,.87],.082,.051,i===0?orange:'#bdcbbd',[Math.PI/2,0,0])
    box([.796,1.38-i*.29+.039,.901],[.017,.054,.005],navy,.001)
  }
  decal([-.38,.79,.771],.85,.12,'core')
  for(let i=0;i<7;i++) box([1.171,1.18,-.77+i*.126],[.022,.38,.044],navy,.009)
  decal([1.173,.80,-.15],.95,.14,'vents','right')
  cylinder([.67,.77,.815],.066,.086,navy,[Math.PI/2,0,0])
  cylinder([.67,.77,.868],.036,.044,orange,[Math.PI/2,0,0])

  // Thermal output printer with continuous paper folded over the front.
  node='output'
  box([2.01,.39,.12],[1.43,.16,1.33],navy,.065)
  box([2.01,.72,.12],[1.43,.62,1.35],cream,.10)
  box([2.01,1.033,.12],[1.44,.105,1.36],'#f9efcf',.055)
  box([2.01,1.09,.17],[1.06,.035,.19],dark,.022)
  box([2.02,1.13,.38],[.83,.045,.51],'#fff8dc',.012)
  box([2.02,1.105,.69],[.83,.043,.29],'#fff8dc',.008,[.23,0,0])
  box([2.02,.946,.837],[.83,.386,.033],'#f3e7bc',.009,[-.20,0,0])
  decal([2.02,1.155,.36],.72,.4,'receiptTop','top')
  decal([2.02,.948,.864],.69,.29,'receipt')
  box([2.49,1.096,-.30],[.16,.024,.19],blue,.025)
  cylinder([2.26,1.105,-.32],.036,.022,orange)
  for(let i=0;i<5;i++) box([2.737,.70,-.28+i*.14],[.015,.20,.045],'#859493',.009)
  // A pair of thick patch cords makes the movement between modules visible.
  cable([[-1.59,.56,.98],[-1.57,.52,1.10],[-1.47,.36,1.16],[-1.20,.345,1.18],[-.92,.39,1.11],[-.87,.56,.85]],orange,.060)
  cable([[.67,.77,.88],[.67,.74,1.04],[.77,.42,1.17],[1.02,.36,1.20],[1.28,.375,1.08],[1.43,.56,.74]],orange,.058)
  cable([[1.12,.69,-.72],[1.27,.44,-.93],[1.68,.39,-.91],[2.02,.55,-.51]],navy,.042)
  return { parts, wires }
}
const assembly = buildAssembly()
const textureCache = new Map<string, HTMLCanvasElement>()
function artworkCanvas(name: string, lang: Lang) {
  const key = name + lang
  const cached = textureCache.get(key)
  if(cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = 600; canvas.height = name === 'question' ? 460 : name === 'screen' ? 208 : 170
  const c = canvas.getContext('2d')!
  const w = canvas.width, h = canvas.height
  const fill = (color: string, x: number, y: number, width: number, height: number) => { c.fillStyle = color; c.fillRect(x,y,width,height) }
  function word(value: string, x: number, y: number, size: number, color: string) { c.font = 'bold '+size+'px Arial, sans-serif'; c.fillStyle = color; c.fillText(value,x,y) }
  if(name==='screen') {
    fill('#15343e',0,0,w,h)
    c.strokeStyle='#2c4a4d'; c.lineWidth=2
    for(let x=10;x<w;x+=34){c.beginPath();c.moveTo(x,2);c.lineTo(x,h);c.stroke()}
    for(let y=10;y<h;y+=34){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
    c.beginPath(); c.lineWidth=8; c.lineJoin='round'; c.lineCap='round'; c.strokeStyle='#ffb06b'
    const peaks=[0,0,0,0,.22,-.22,.38,-.48,.60,-.73,.97,-.84,.62,-.51,.41,-.33,.22,-.14,.08,0,0,0,0]
    peaks.forEach((n,i)=>{const x=20+i*(w-40)/(peaks.length-1), y=105-n*85; if(!i)c.moveTo(x,y);else c.lineTo(x,y)});c.stroke()
  } else if(name==='question'){
    fill('#fff3ce',0,0,w,h);fill(blue,9,20,65,64);word('?',23,72,55,'#fff3ce')
    word(lang==='tr'?'GİRDİ':'INPUT',93,70,51,navy);fill(navy,10,106,568,5)
    for(let i=0;i<5;i++) fill(i===0?blue:'#839a9c',10,143+i*51,[448,536,374,492,261][i],i===0?14:9)
  } else if(name.startsWith('receipt')){
    fill(name==='receiptTop'?'#fff8dc':'#f3e7bc',0,0,w,h)
    if(name==='receiptTop'){word(lang==='tr'?'YANIT':'OUTPUT',12,47,42,blue);fill(navy,12,68,560,5)}
    for(let i=0;i<3;i++) fill(i===0?navy:'#80908a',12,(name==='receiptTop'?89:19)+i*28,[462,545,358][i],8)
  } else if(name==='core'){
    fill(deepBlue,0,0,w,h);word(lang==='tr'?'YA  /  MODEL':'AW  /  MODEL',9,125,88,'#ffeacc')
  } else if(name==='serial'){
    fill('#e6e1c7',0,0,w,h);word('A—01',13,122,103,navy)
    for(let i=0;i<20;i++)fill(navy,330+i*12,24, i%3===0?8:4,117)
  } else {
    fill('#e8e5d2',0,0,w,h)
    for(let i=0;i<34;i++)fill(navy,12+i*11,18,i%3===0?7:3,134)
    word('01',425,125,100,navy)
  }
  textureCache.set(key,canvas);return canvas
}
const geoCache = new Map<string,THREE.BufferGeometry>()
function geometryFor(part: Part) {
  const key=[part.type,...part.s,part.radius].join('/')
  let g=geoCache.get(key)
  if(g)return g
  const [w,h,d]=part.s
  g = part.type==='cyl'?new THREE.CylinderGeometry(w/2,w/2,h,24):part.type==='decal'?new THREE.PlaneGeometry(w,h):new RoundedBoxGeometry(w,h,d,2,Math.min(part.radius,w/2,h/2,d/2))
  geoCache.set(key,g); return g
}
const matCache = new Map<string,THREE.Material>()
function materialFor(part: Part,lang: Lang){
  const key=part.artwork?part.artwork+lang:part.color
  let m=matCache.get(key);if(m)return m
  if(part.artwork){const map=new THREE.CanvasTexture(artworkCanvas(part.artwork,lang));map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;m=new THREE.MeshBasicMaterial({map,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1})}
  else m=new THREE.MeshStandardMaterial({color:part.color,roughness:.66,metalness:.065})
  matCache.set(key,m);return m
}
const wireGeometry = assembly.wires.map(w=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(w.points.map(p=>new THREE.Vector3(...p))),48,w.radius,12,false))
const signalPaths:Record<string,V[]>={
  input:[[-2.05,1.63,.27],[-2.05,1.36,.29],[-2.04,.95,.32],[-1.67,.89,.69]],
  source:[[-1.65,1.12,-.82],[-1.27,1.16,-.82],[-1.06,1.58,-.72],[-.85,1.91,-.58]],
  model:[[-.77,1.21,.865],[-.53,1.21,.865],[-.33,1.29,.865],[-.18,1.13,.865],[-.05,1.36,.865],[.12,1.18,.865],[.46,1.21,.865]],
  tool:assembly.wires[1].points.map(([x,y,z])=>[x,y+.06,z+.025]),
  output:[[2.01,1.13,.16],[2.01,1.17,.35],[2.01,1.14,.69],[2.01,1.03,.87],[2.01,.84,.88]]
}
const signalCurves=Object.fromEntries(Object.entries(signalPaths).map(([key,points])=>[key,new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)))]))
function Signal({node,animate}:{node:string;animate:boolean}){
  const marker=useRef<THREE.Group>(null),phase=useRef(0)
  const invalidate=useThree(state=>state.invalidate)
  useEffect(()=>{phase.current=0;invalidate()},[node,animate,invalidate])
  useFrame((state,delta)=>{
    if(!marker.current)return
    const curve=signalCurves[node]
    if(!curve)return
    if(animate)phase.current=(phase.current+Math.min(delta,.065)*.65)%1
    curve.getPointAt(animate?phase.current:.5,marker.current.position)
    if(animate)state.invalidate()
  })
  return <group ref={marker}><mesh><sphereGeometry args={[.080,16,12]}/><meshBasicMaterial color="#ff8748" toneMapped={false}/></mesh><mesh position={[.013,.023,.037]}><sphereGeometry args={[.056,12,8]}/><meshBasicMaterial color="#fff3c8" toneMapped={false}/></mesh></group>
}
function ProjectionSignal({node,animate,width,height}:{node:string;animate:boolean;width:number;height:number}){
  const ref=useRef<HTMLSpanElement>(null)
  useEffect(()=>{
    const curve=signalCurves[node],marker=ref.current
    if(!curve||!marker)return
    const cam=getCamera(width,height),point=new THREE.Vector3(),start=performance.now()
    let frame=0
    function draw(time:number){
      curve.getPointAt(animate?(Math.max(0,time-start)*.00065)%1:.5,point).project(cam)
      marker!.style.left=(point.x+1)*width/2+'px';marker!.style.top=(1-point.y)*height/2+'px'
      if(animate)frame=requestAnimationFrame(draw)
    }
    draw(start);return()=>cancelAnimationFrame(frame)
  },[node,animate,width,height])
  return <span className="projection-signal" aria-hidden="true" ref={ref}/>
}
function SetupCamera(){
  const {camera,size}=useThree()
  useLayoutEffect(()=>{const cam=camera as THREE.OrthographicCamera
    cam.position.copy(eye);cam.lookAt(target);cam.left=-viewWidth/2;cam.right=viewWidth/2;cam.top=viewWidth/2*size.height/size.width;cam.bottom=-cam.top;cam.updateProjectionMatrix()
  },[camera,size])
  return null
}
function Ready({onReady}:{onReady:()=>void}){
  const ready=useRef(false)
  useFrame(()=>{if(!ready.current){ready.current=true;onReady()}})
  return null
}
class SceneBoundary extends Component<{children:ReactNode; onFail:()=>void},{failed:boolean}>{
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){this.props.onFail()}
  render(){return this.state.failed?null:this.props.children}
}
function getCamera(width:number,height:number){
  const h=viewWidth*height/width
  const cam=new THREE.OrthographicCamera(-viewWidth/2,viewWidth/2,h/2,-h/2,.01,100)
  cam.position.copy(eye);cam.lookAt(target);cam.updateMatrixWorld();return cam
}
const hotspots = [
  {id:'input',p:[-2.04,1.64,.20] as V,offset:[-9,-22],tr:'Girdi',en:'Input'},
  {id:'model',p:[.11,2.02,-.25] as V,offset:[15,-26],tr:'Model',en:'Model'},
  {id:'output',p:[2.34,1.11,.20] as V,offset:[14,-22],tr:'Yanıt',en:'Answer'},
  {id:'source',p:[-1.47,1.09,-.82] as V,offset:[-3,-38],tr:'Kaynak',en:'Source'},
  {id:'tool',p:[1.25,.44,1.08] as V,offset:[12,42],tr:'Araç',en:'Tool'}
]
let pickTargets:THREE.Mesh[]|undefined
function moduleAt(x:number,y:number,width:number,height:number){
  if(!pickTargets){
    pickTargets=assembly.parts.filter(part=>part.node).map(part=>{const mesh=new THREE.Mesh(geometryFor(part));mesh.position.set(...part.p);mesh.rotation.set(...part.rot);mesh.userData.node=part.node;mesh.updateMatrixWorld();return mesh})
    wireGeometry.forEach(g=>{const mesh=new THREE.Mesh(g);mesh.userData.node='tool';mesh.updateMatrixWorld();pickTargets!.push(mesh)})
  }
  const ray=new THREE.Raycaster()
  ray.setFromCamera(new THREE.Vector2(x/width*2-1,1-y/height*2),getCamera(width,height))
  return ray.intersectObjects(pickTargets,false)[0]?.object.userData.node as string|undefined
}
// Orthographic software projection keeps the instrument available without a GPU.
const rightAxis = new THREE.Vector3(0, 1, 0).cross(direction).normalize()
const upAxis = direction.clone().cross(rightAxis)
const lightAxis = new THREE.Vector3(-.65, 1.1, .65).normalize()
type ProjectedVertex = { x:number; y:number; z:number; light:number; u:number; v:number }
type Surface = { vertices:ProjectedVertex[]; indices:ArrayLike<number>; rgb:number[]; artwork?:string }
let surfaces:Surface[]|undefined

function projectedSurfaces(){
  if(surfaces)return surfaces
  const meshes = [
    ...assembly.parts.map(part=>({geometry:geometryFor(part),origin:part.p,rotation:part.rot,color:part.color,artwork:part.artwork})),
    ...assembly.wires.map((wire,i)=>({geometry:wireGeometry[i],origin:[0,0,0] as V,rotation:[0,0,0] as V,color:wire.color,artwork:undefined}))
  ]
  surfaces=meshes.map(({geometry,origin,rotation,color,artwork})=>{
    const positions=geometry.getAttribute('position'), normals=geometry.getAttribute('normal'), uvs=geometry.getAttribute('uv')
    const rotationQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)), move=new THREE.Vector3(...origin)
    const vertices:ProjectedVertex[]=[],point=new THREE.Vector3(),normal=new THREE.Vector3()
    for(let i=0;i<positions.count;i++){
      point.fromBufferAttribute(positions,i).applyQuaternion(rotationQ).add(move).sub(target)
      normal.fromBufferAttribute(normals,i).applyQuaternion(rotationQ)
      vertices.push({x:point.dot(rightAxis),y:-point.dot(upAxis),z:point.dot(direction),light:.74+.27*Math.max(0,normal.dot(lightAxis))+.035*Math.max(0,normal.y),u:uvs.getX(i),v:1-uvs.getY(i)})
    }
    const hex=Number.parseInt(color.slice(1),16)
    return {vertices,indices:geometry.index?.array||Uint32Array.from({length:vertices.length},(_,i)=>i),rgb:[hex>>16,(hex>>8)&255,hex&255],artwork}
  })
  return surfaces
}
const imageDataCache=new Map<string,ImageData>()
function artworkPixels(name:string,lang:Lang){
  const key=name+lang
  let pixels=imageDataCache.get(key)
  if(!pixels){const c=artworkCanvas(name,lang);pixels=c.getContext('2d')!.getImageData(0,0,c.width,c.height);imageDataCache.set(key,pixels)}
  return pixels
}
function paintFallback(canvas:HTMLCanvasElement,width:number,height:number,lang:Lang){
  const ctx=canvas.getContext('2d')
  if(!ctx||width<=0||height<=0)return
  const ratio=Math.min(1.75,Math.max(1.35,window.devicePixelRatio||1),1300/width)
  const w=Math.round(width*ratio),h=Math.round(height*ratio),scale=w/viewWidth
  canvas.width=w;canvas.height=h
  const picture=ctx.createImageData(w,h),pixels=picture.data,depth=new Float32Array(w*h).fill(-Infinity)
  for(const {vertices,indices,rgb,artwork} of projectedSurfaces()){
    const texture=artwork?artworkPixels(artwork,lang):null
    for(let i=0;i<indices.length;i+=3){
      const a=vertices[indices[i]],b=vertices[indices[i+1]],c=vertices[indices[i+2]]
      const ax=a.x*scale+w/2,ay=a.y*scale+h/2,bx=b.x*scale+w/2,by=b.y*scale+h/2,cx=c.x*scale+w/2,cy=c.y*scale+h/2
      const determinant=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
      if(determinant>=-.0001)continue
      const left=Math.max(0,Math.floor(Math.min(ax,bx,cx))),right=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx)))
      const top=Math.max(0,Math.floor(Math.min(ay,by,cy))),bottom=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)))
      const da=(by-cy)/determinant,db=(cy-ay)/determinant
      for(let y=top;y<=bottom;y++){
        let wa=da*(left+.5-cx)+(cx-bx)*(y+.5-cy)/determinant
        let wb=db*(left+.5-cx)+(ax-cx)*(y+.5-cy)/determinant
        for(let x=left;x<=right;x++,wa+=da,wb+=db){
          const wc=1-wa-wb
          if(wa<-.0002||wb<-.0002||wc<-.0002)continue
          const pos=y*w+x,z=wa*a.z+wb*b.z+wc*c.z+(texture ? .001 : 0)
          if(z<=depth[pos])continue
          depth[pos]=z
          let red=rgb[0],green=rgb[1],blueValue=rgb[2]
          if(texture){
            const u=Math.min(texture.width-1,Math.max(0,Math.floor((wa*a.u+wb*b.u+wc*c.u)*texture.width)))
            const v=Math.min(texture.height-1,Math.max(0,Math.floor((wa*a.v+wb*b.v+wc*c.v)*texture.height)))
            const pixel=4*(v*texture.width+u)
            red=texture.data[pixel];green=texture.data[pixel+1];blueValue=texture.data[pixel+2]
          }
          const light=texture?1:wa*a.light+wb*b.light+wc*c.light
          const j=pos*4
          pixels[j]=red*light;pixels[j+1]=green*light;pixels[j+2]=blueValue*light;pixels[j+3]=255
        }
      }
    }
  }
  ctx.putImageData(picture,0,0)
  // The blurred chassis silhouette grounds the instrument on the drawing field.
  const camera=getCamera(w,h)
  ctx.save();ctx.globalCompositeOperation='destination-over';ctx.filter='blur('+Math.max(3,w*.009)+'px)'
  ctx.beginPath()
  const footprint=[[-3,-1.32],[3,-1.32],[3,1.32],[-3,1.32]]
  footprint.forEach(([x,z],i)=>{const p=new THREE.Vector3(x+.05,-.03,z+.09).project(camera);const sx=(p.x+1)*w/2,sy=(1-p.y)*h/2;if(i===0)ctx.moveTo(sx,sy);else ctx.lineTo(sx,sy)})
  ctx.closePath();ctx.fillStyle='rgba(48,73,78,.29)';ctx.fill();ctx.restore()
}
export default function WorkshopScene({lang,activeNode,running,onInspect,animations}:Props){
  const stage=useRef<HTMLDivElement>(null), fallback=useRef<HTMLCanvasElement>(null)
  const [size,setSize]=useState({width:720,height:396}),[webgl,setWebgl]=useState(false),[ready,setReady]=useState(false)
  const [visible,setVisible]=useState(true),reduced=useReducedMotion()
  useEffect(()=>{if(!stage.current||!('IntersectionObserver' in window))return;const ob=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));ob.observe(stage.current);return()=>ob.disconnect()},[])
  const showSignal=running&&visible&&!!signalCurves[activeNode]
  useLayoutEffect(()=>{if(!stage.current)return;const ob=new ResizeObserver(([e])=>setSize({width:e.contentRect.width,height:e.contentRect.height}));ob.observe(stage.current);return()=>ob.disconnect()},[])
  useEffect(()=>{const test=document.createElement('canvas');try{const gl=test.getContext('webgl2',{failIfMajorPerformanceCaveat:true});if(gl){gl.getExtension('WEBGL_lose_context')?.loseContext();setWebgl(true)}}catch{/* Keep the canvas projection on devices without WebGL. */}},[])
  useLayoutEffect(()=>{if(fallback.current&&!ready)paintFallback(fallback.current,size.width,size.height,lang)},[size,lang,ready])
  const positions=useMemo(()=>{const camera=getCamera(size.width,size.height);return hotspots.map(h=>{const v=new THREE.Vector3(...h.p).project(camera);return {left:(v.x+1)*size.width/2+h.offset[0],top:(1-v.y)*size.height/2+h.offset[1]}})},[size])
  return <div className={'scene-stage'+(running?' is-running':'')} ref={stage} role="group" aria-label={lang==='tr'?'Etkileşimli yanıt makinesi':'Interactive answer machine'} onClick={e=>{
    if((e.target as Element).closest('button'))return
    const rect=e.currentTarget.getBoundingClientRect()
    const node=moduleAt(e.clientX-rect.left,e.clientY-rect.top,rect.width,rect.height)
    if(node)onInspect(node)
  }}>
    <canvas className="machine-projection" ref={fallback} aria-hidden="true" style={{visibility:ready?'hidden':'visible'}}/>
    {webgl&&<div className="webgl-machine" aria-hidden="true" style={{visibility:ready?'visible':'hidden'}}><SceneBoundary onFail={()=>{setWebgl(false);setReady(false)}}><Canvas orthographic camera={{position:eye.toArray(),near:.01,far:100}} frameloop="demand" dpr={[1,1.7]} gl={{alpha:true,antialias:true,powerPreference:'low-power'}} onCreated={({gl})=>{gl.toneMapping=THREE.NoToneMapping;gl.setClearColor(0,0);gl.domElement.addEventListener('webglcontextlost',()=>{setReady(false);setWebgl(false)},{once:true})}}>
      <Suspense fallback={null}><SetupCamera/><ambientLight intensity={1.32}/><hemisphereLight args={['#f9fbff','#c0caca',1.00]}/><directionalLight position={[-4,9,5]} intensity={2.05}/><directionalLight position={[4,3,-4]} intensity={.7}/>
      {assembly.parts.map((part,i)=><mesh key={i} position={part.p} rotation={part.rot} geometry={geometryFor(part)} material={materialFor(part,lang)} dispose={null}/>)}
      {assembly.wires.map((wire,i)=><mesh key={i} geometry={wireGeometry[i]}><meshStandardMaterial color={wire.color} roughness={.55}/></mesh>)}
      {showSignal&&<Signal node={activeNode} animate={animations&&!reduced}/>}
      <ContactShadows position={[0,-.035,.03]} scale={11} opacity={.40} blur={2.6} far={3.7} resolution={384} frames={1} color="#345361"/>
      <Ready onReady={()=>setReady(true)}/></Suspense>
    </Canvas></SceneBoundary></div>}
    {!ready&&showSignal&&<ProjectionSignal node={activeNode} animate={animations&&!reduced} {...size}/>}
    {hotspots.map((h,i)=><button key={h.id} className={'machine-pin pin-'+h.id+(activeNode===h.id?' is-current':'')} style={positions[i]} onClick={()=>onInspect(h.id)} aria-pressed={activeNode===h.id}><span className="pin-dot"/>{h[lang]}</button>)}
  </div>
}
