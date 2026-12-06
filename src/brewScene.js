import * as THREE from 'three'
import { createBrewGlass } from './brewGlass'

// The pub interior supplies the warm reflected light. Broad backlighting
// and two vertical strip lights define the lip and shoulders of the dimples.
async function studioProbe() {
  const width = 384, height = 192
  const canvas = document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#806549'
  ctx.fillRect(0,0,width,height)
  const interior=new Image()
  interior.src=import.meta.env.BASE_URL+'images/real-interior-bar.jpg'
  try {
    await interior.decode()
    ctx.filter='blur(5px)'
    ctx.drawImage(interior,-10,-7,width+20,height+14)
  } catch {
    // The light panels still define the glass if the interior photo is unavailable.
  }
  const photo=ctx.getImageData(0,0,width,height).data
  const data=new Uint16Array(width*height*4)
  const {smoothstep} = THREE.MathUtils
  function panel(u,v,cx,cy,w,h,feather) {
    return (1-smoothstep(Math.abs(u-cx),w,w+feather)) *
           (1-smoothstep(Math.abs(v-cy),h,h+feather))
  }
  for (let y=0;y<height;y++) {
    for(let x=0;x<width;x++) {
      const u=x/width, v=y/height
      const imageOffset=((height-1-y)*width+x)*4
      const strip=3.8*panel(u,v,.58,.59,.015,.235,.009)
        + 2.9*panel(u,v,.91,.56,.029,.208,.014)
        + 1.3*panel(u,v,.962,.52,.005,.16,.008)
      const backlight=Math.exp(-(((u-.225)/.097)**2+((v-.438)/.155)**2))
      const floor=1-smoothstep(v,.09,.36)
      const offset=(y*width+x)*4
      for(let c=0;c<3;c++){
        const room=(photo[imageOffset+c]/255)**2.2
        const intensity=.035+room*1.5+strip+backlight*[1.75,1.38,1.03][c]+floor*.16
        data[offset+c]=THREE.DataUtils.toHalfFloat(intensity)
      }
      data[offset+3]=THREE.DataUtils.toHalfFloat(1)
    }
  }
  const map=new THREE.DataTexture(data,width,height,THREE.RGBAFormat,THREE.HalfFloatType)
  map.mapping=THREE.EquirectangularReflectionMapping
  map.wrapS=THREE.RepeatWrapping
  map.minFilter=map.magFilter=THREE.LinearFilter
  map.needsUpdate=true
  return map
}

function barleyEars() {
  const grain=new THREE.MeshStandardMaterial({color:0xc99c52,roughness:.52,metalness:.10})
  const line=new THREE.LineBasicMaterial({color:0xa58143})
  const kernel=new THREE.SphereGeometry(1,12,8)
  return Array.from({length:3},(_,i)=>{
    const ear=new THREE.Group()
    const kernels=new THREE.InstancedMesh(kernel,grain,12)
    const stalk=new THREE.Object3D(), awns=[]
    for(let pair=0;pair<6;pair++){
      for(const [side,sign] of [-1,1].entries()){
        const y=-.32+pair*.106
        const width=.052*(1-.055*pair)
        stalk.position.set(sign*.063,y,.018*Math.cos(pair))
        stalk.rotation.set(.10,0,-sign*.44)
        stalk.scale.set(width,.126,width*.8)
        stalk.updateMatrix()
        kernels.setMatrixAt(2*pair+side,stalk.matrix)
        awns.push(sign*.102,y+.08,0,sign*(.23-.012*pair),y+.34,.018)
      }
    }
    awns.push(0,-.65,0,0,.45,0)
    const stems=new THREE.BufferGeometry()
    stems.setAttribute('position',new THREE.Float32BufferAttribute(awns,3))
    ear.add(kernels,new THREE.LineSegments(stems,line))
    ear.scale.setScalar([.85,.65,.74][i])
    return ear
  })
}

export async function createBrewScene(canvas,{context=null,glassOnly=false,pixelRatio=Math.min(devicePixelRatio,1.6)}={}) {
  const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:'low-power'})
  renderer.setClearColor(0x000000,0)
  renderer.setPixelRatio(pixelRatio)
  renderer.toneMapping=THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.03

  const scene=new THREE.Scene()
  const camera=new THREE.PerspectiveCamera(30,1,.1,30)
  camera.position.set(0,.87,7)
  const probe=await studioProbe()
  const generator=new THREE.PMREMGenerator(renderer)
  const environment=generator.fromEquirectangular(probe)
  generator.dispose()
  scene.environment=environment.texture
  scene.environmentIntensity=.88
  const key=new THREE.DirectionalLight(0xfff0dd,1.32)
  key.position.set(-3,4,4)
  const fill=new THREE.DirectionalLight(0xffe8cf,.73)
  fill.position.set(4,2,-3)
  scene.add(key,fill)

  const glass=createBrewGlass(probe)
  const ears=glassOnly ? [] : barleyEars()
  scene.add(glass.group,...ears)
  let cursor=0
  function draw(progress=cursor) {
    cursor=progress
    glass.setPour(progress)
    const orbit=progress*Math.PI*2
    const swing=Math.sin(orbit)
    glass.group.rotation.set(.015+swing*.078, orbit-.025, -.014+swing*.068)
    glass.group.position.y=.035*(1-Math.cos(orbit))
    const spread=Math.min(3.7,camera.aspect*1.45)
    ears.forEach((ear,i)=>{
      ear.position.set([-.87,.89,-.72][i]*spread,[.66,.04,-.84][i]+swing*.085,-.4)
      ear.rotation.set(.22,.28+swing*.35,[-.62,.68,.94][i]+swing*.18)
      ear.visible=camera.aspect>1.12 || (i===1 && spread>1.12)
    })
    renderer.render(scene,camera)
  }
  function resize() {
    const {width,height}=canvas.getBoundingClientRect()
    if(!width||!height) return
    renderer.setSize(width,height,false)
    camera.aspect=width/height
    camera.position.z=Math.max(6.95,3.85/camera.aspect)
    camera.lookAt(0,-.015,0)
    camera.updateProjectionMatrix()
    draw()
  }
  resize()
  return {draw,resize,dispose(){
    const resources=new Set([...glass.textures,probe,environment])
    scene.traverse(obj=>{
      if(obj.geometry) resources.add(obj.geometry)
      if(obj.material) resources.add(obj.material)
      if(obj.isInstancedMesh) resources.add(obj)
    })
    resources.forEach(resource=>resource.dispose())
    renderer.dispose()
  }}
}
