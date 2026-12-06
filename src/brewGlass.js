import * as THREE from 'three'
import { beers } from './beers'

const TAU = Math.PI * 2
const { smoothstep, clamp } = THREE.MathUtils
const bottom = -1.48
const rim = 1.4
const beerLine = .79

function seededRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function canvasTexture(width, height, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d'), width, height)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  return map
}

// The shell, beer and ink all follow this same mould. Long thumbprints have
// rounded shoulders, with a shorter row of facets just above the heavy foot.
function radiusAt(a, y) {
  const foot = .072 * (1 - smoothstep(y, -1.28, -.62))
  const shoulder = .054 * smoothstep(y, -.35, .62)
  const lip = .032 * smoothstep(y, .82, rim)
  const bevel = .029 * (1 - smoothstep(y, bottom, bottom + .04))
  function recess(offset, center, height, halfAngle) {
    const angle = Math.acos(clamp(Math.cos(7 * (a - offset)), -1, 1)) / 7
    const d = (angle / halfAngle) ** 2.8 + Math.abs((y - center) / height) ** 3.4
    return 1 - smoothstep(d, .04, 1.45)
  }
  const frontAngle = Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))
  const printPanel = .13 + .87*smoothstep(frontAngle,.26,.81)
  return .70 + foot + shoulder - lip - bevel
    - .066 * printPanel * recess(.085+.038*y, -.08, .68, .34)
    - .034 * recess(.39, -1.04, .205, .31)
}

// Analytic surface normals keep the reflection continuous across the UV seam.
function surface(low, high, radius, columns = 140, rows = 80, start = -Math.PI, sweep = TAU) {
  const geometry = new THREE.PlaneGeometry(1, 1, columns, rows)
  const { position, normal, uv } = geometry.attributes
  const eps = .0007
  const n = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    const a = start + uv.getX(i) * sweep
    const y = low + uv.getY(i) * (high - low)
    const r = radius(a, y)
    const slope = (radius(a, y + eps) - radius(a, y - eps)) / (2 * eps)
    const twist = (radius(a + eps, y) - radius(a - eps, y)) / (2 * eps * r)
    const sin = Math.sin(a), cos = Math.cos(a)
    position.setXYZ(i, r * sin, y, r * cos)
    n.set(sin - twist * cos, -slope, cos + twist * sin).normalize()
    normal.setXYZ(i, n.x, n.y, n.z)
  }
  return geometry
}

function lathe(profile, material) {
  const points = profile.map(([r,y]) => new THREE.Vector2(r,y))
  return new THREE.Mesh(new THREE.LatheGeometry(points, 128), material)
}

// A white screen print with the open ring and brush lettering from the glass.
// The transparent texels leave the liquid and its highlights visible.
function frontPrint() {
  return canvasTexture(768, 768, ctx => {
    ctx.scale(3, 3)
    ctx.strokeStyle = ctx.fillStyle = '#fffaf0'
    ctx.lineCap = 'round'
    ctx.lineWidth = 4.1
    for (const [start, end] of [[-2.89,-.30],[.30,2.90]]) {
      ctx.beginPath()
      ctx.arc(128,128,108,start,end)
      ctx.stroke()
    }
    ctx.save()
    ctx.translate(14,75)
    ctx.rotate(-.045)
    ctx.scale(.816,.816)
    // Five individual outlines preserve the sign's rising strokes at every resolution.
    const letters = [
      'M8 113 Q18 86 27 63 L9 65 Q6 65 8 61 L15 52 L32 49 Q44 19 56 9 Q66 0 75 5 Q84 11 81 19 L77 28 Q68 25 66 18 Q60 14 48 46 L68 41 L64 53 L43 59 L24 108 Q18 115 8 113 Z',
      'M72 46 C88 36 102 40 101 55 C101 69 89 90 76 100 C66 108 51 108 49 94 C45 79 59 55 72 46 Z M79 54 C71 57 62 76 61 88 C61 94 66 96 71 90 C80 83 89 63 88 57 Q86 49 79 54 Z',
      'M108 98 Q119 60 145 4 L161 0 Q159 11 140 48 L121 94 Q113 102 108 98 Z',
      'M135 98 Q149 59 170 3 L185 0 Q185 11 163 62 Q179 53 194 35 L210 37 Q205 48 180 69 L200 93 Q197 101 185 101 Q173 95 156 76 L149 94 Q142 102 135 98 Z',
      'M228 43 Q247 31 263 36 Q274 41 266 53 L252 60 Q247 60 248 53 L252 46 Q239 44 227 55 Q222 60 231 64 L251 72 Q266 78 252 91 Q235 106 213 106 Q200 106 197 97 Q194 89 207 83 L217 81 Q222 83 216 89 Q209 94 215 96 Q227 98 239 89 Q245 84 234 81 L217 75 Q200 71 206 61 Q213 51 228 43 Z',
    ]
    for (const letter of letters) ctx.fill(new Path2D(letter), 'evenodd')
    ctx.restore()
    ctx.textAlign = 'center'
    ctx.font = 'italic bold 19px Arial'
    ctx.fillText('we brew',128,175)
    ctx.fillText('memories!',128,195)
  })
}

function reversePrint(beer) {
  return canvasTexture(768, 420, (ctx,w,h) => {
    ctx.fillStyle='#fff8e8'
    ctx.textAlign='center'
    ctx.font='bold 31px Arial'
    ctx.fillText('F O L K S    /    A G R A',w/2,82)
    ctx.fillRect(148,112,w-296,3)
    ctx.font='italic bold 83px Georgia'
    ctx.fillText(beer.name,w/2,233)
    ctx.font='bold 28px Arial'
    ctx.fillText(beer.abv+'     ·     '+beer.ibu,w/2,319)
    ctx.fillRect(315,h-58,w-630,3)
  })
}

function foamTexture() {
  return canvasTexture(512,256,(ctx,w,h) => {
    ctx.fillStyle='#f6e6c8'
    ctx.fillRect(0,0,w,h)
    const rand=seededRandom(41)
    for (let i=0; i<7600; i++) {
      const x=rand()*w, y=rand()*h, r=.35+rand()**4*3.1
      ctx.beginPath()
      ctx.arc(x,y,r,0,TAU)
      ctx.fillStyle='rgba(124,96,69,.22)'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(x-r*.22,y-r*.25,r*.69,0,TAU)
      ctx.fillStyle='#fff1d7'
      ctx.fill()
    }
  })
}

function foamHeight(x,z) {
  const interior = 1-smoothstep(Math.hypot(x,z), .55, .70)
  const mound = (cx,cz,w) => Math.exp(-((x-cx)**2 + (z-cz)**2)/w)
  return 1.394 + interior * (.04 + .094*mound(-.28,.19,.068)
    + .072*mound(.25,-.25,.14) + .012*Math.sin(13*x+4*z)*Math.cos(10*z))
}

function foamCrown(material, texture) {
  // Concentric rings are needed for an uneven meniscus, not just a flat disc.
  const rings = new THREE.PlaneGeometry(1,1,120,32)
  const { position, uv } = rings.attributes
  for (let i=0;i<position.count;i++) {
    const a=uv.getX(i)*TAU, r=(1-uv.getY(i))*.701
    const x=Math.sin(a)*r, z=Math.cos(a)*r
    position.setXYZ(i,x,foamHeight(x,z),z)
    uv.setXY(i,x*.8+.5,z*.8+.5)
  }
  rings.computeVertexNormals()
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return new THREE.Mesh(rings,material)
}

const pourOptics = [
  { absorption:[.54,1.32,2.82], haze:[.05,.017,.004] },
  { absorption:[.88,1.86,3.45], haze:[.043,.009,.002] },
  { absorption:[.43,1.07,2.62], haze:[.22,.112,.025] },
  { absorption:[2.98,4.15,5.50], haze:[.017,.006,.003] },
]

function beerMaterial(probe) {
  return new THREE.ShaderMaterial({
    uniforms: {
      room:{value:probe}, absorption:{value:new THREE.Vector3()}, haze:{value:new THREE.Vector3()},
    },
    vertexShader: `
      varying vec3 worldPoint;
      varying vec3 worldNormal;
      varying vec2 coordinates;
      void main() {
        vec4 p = modelMatrix * vec4(position,1.);
        worldPoint = p.xyz;
        worldNormal = mat3(modelMatrix) * normal;
        coordinates = uv;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: `
      uniform sampler2D room;
      uniform vec3 absorption;
      uniform vec3 haze;
      varying vec3 worldPoint;
      varying vec3 worldNormal;
      varying vec2 coordinates;
      vec3 lightFrom(vec3 direction) {
        vec2 uv = vec2(atan(direction.z,direction.x) / 6.2831853 + .5,
                       asin(clamp(direction.y,-1.,1.)) / 3.14159265 + .5);
        return texture2D(room,uv).rgb;
      }
      void main() {
        vec3 n = normalize(worldNormal);
        vec3 view = normalize(cameraPosition - worldPoint);
        float facing = clamp(dot(n,view),0.,1.);
        // Approximate the second interface of a curved, liquid-filled glass.
        vec3 ray = refract(-view,n,1./1.334);
        vec3 back = normalize(vec3(-n.x, .14*n.y, -n.z) + .82*ray);
        vec3 through = refract(ray,-back,1.334);
        if (dot(through,through)<.01) through=ray;
        vec3 direction = normalize(mix(ray,through,.74));
        vec3 light = lightFrom(normalize(worldPoint + 2.75*direction));
        float pathLength = (.52 + 1.28*pow(facing,.78)) * mix(.87,1.17,coordinates.y);
        vec3 transmittance = exp(-absorption*pathLength);
        float headShadow = 1. - .32 * smoothstep(.86,1.,coordinates.y);
        vec3 color = headShadow * transmittance * (vec3(.28,.21,.14) + light*.94) + haze;
        float fresnel = .016 + .15*pow(1.-facing,3.);
        color += lightFrom(reflect(-view,n))*fresnel;
        float foot = exp(-65.*abs(coordinates.y-.035));
        color += foot*transmittance*.27;
        gl_FragColor = vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

export function createBrewGlass(probe) {
  const group = new THREE.Group()
  const glass = new THREE.MeshPhysicalMaterial({
    color:0xe2d8c1, roughness:.065, metalness:.88, clearcoat:1, clearcoatRoughness:.035,
    transparent:true, opacity:.62, depthWrite:false,
  })
  glass.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',
      'diffuseColor.a *= .20 + 1.32 * pow(1.0 - abs(dot(normalize(normal),normalize(vViewPosition))), 1.45);\n#include <opaque_fragment>')
  }
  const shell = new THREE.Mesh(surface(bottom,rim,radiusAt),glass)
  shell.renderOrder=2
  group.add(shell)
  group.add(lathe([[.001,bottom-.006],[.726,bottom-.006],[.751,-1.475],[.765,-1.446],
    [.762,-1.406],[.741,-1.371],[.689,-1.321],[.001,-1.321]],glass))
  const lip = new THREE.Mesh(new THREE.TorusGeometry(.708,.015,12,140),glass)
  lip.rotation.x = Math.PI/2
  lip.position.y = rim
  lip.renderOrder=3
  group.add(lip)

  const innerRadius = (a,y) => radiusAt(a,y)-.025
  const liquid = beerMaterial(probe)
  group.add(new THREE.Mesh(surface(-1.345,beerLine+.012,innerRadius),liquid))
  group.add(lathe([[.001,-1.345],[.725,-1.345],[.739,-1.317]],liquid))

  const foamMap=foamTexture()
  const foam=new THREE.MeshStandardMaterial({color:0xfff8e8,map:foamMap,bumpMap:foamMap,bumpScale:.008,roughness:.91})
  const wetFoam=foam.clone()
  wetFoam.vertexColors=true
  const headGeometry=surface(beerLine,1.399,innerRadius,140,26)
  const pos=headGeometry.attributes.position
  const colors=[]
  for (let i=0;i<pos.count;i++) {
    const a=Math.atan2(pos.getX(i),pos.getZ(i))
    const t=headGeometry.attributes.uv.getY(i)
    pos.setY(i,pos.getY(i)+(1-t)*(.011*Math.sin(a*4)+.006*Math.sin(a*11)))
    const wetness=(1-smoothstep(t,0,.17))
    colors.push(1,1-.16*wetness,1-.32*wetness)
  }
  headGeometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  group.add(new THREE.Mesh(headGeometry,wetFoam),foamCrown(foam,foamMap))
  const rand=seededRandom(67)
  const pores=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),foam,240)
  const grain=new THREE.Object3D()
  for(let i=0;i<pores.count;i++) {
    const a=rand()*TAU, r=Math.sqrt(rand())*.661
    const x=r*Math.sin(a), z=r*Math.cos(a), s=.006+rand()**3*.034
    grain.position.set(x,foamHeight(x,z)-.003,z)
    grain.scale.set(s,s*.48,s)
    grain.updateMatrix()
    pores.setMatrixAt(i,grain.matrix)
  }
  group.add(pores)

  // Tiny points of carbonation collect on the moulded inner wall.
  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),
    new THREE.MeshStandardMaterial({color:0xffe4a7,metalness:.5,roughness:.14,transparent:true,opacity:.46}),360)
  for(let i=0;i<bubbles.count;i++) {
    const a=rand()*TAU, y=-1.30+rand()*2.05
    const r=innerRadius(a,y)+.001, s=.0016+rand()**5*.0068
    grain.position.set(r*Math.sin(a),y,r*Math.cos(a))
    grain.scale.set(s,s*1.22,s)
    grain.updateMatrix()
    bubbles.setMatrixAt(i,grain.matrix)
  }
  group.add(bubbles)

  const stamp=frontPrint()
  const batchMarks=beers.map(reversePrint)
  function print(map,angle,width,low,high) {
    const ink=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false})
    const geometry=surface(low,high,(a,y)=>radiusAt(a,y)+.0025,64,42,angle-width/2,width)
    const decal=new THREE.Mesh(geometry,ink)
    decal.renderOrder=4
    group.add(decal)
    return ink
  }
  print(stamp,0,1.37,-.52,.40)
  const reverse=print(batchMarks[0],Math.PI,1.62,-.35,.30)
  const nextValue = new THREE.Vector3()
  const cream = new THREE.Color(0xfff8e8)
  const tan = new THREE.Color(0xe4b88c)
  return {
    group,
    textures:[stamp,...batchMarks,foamMap],
    setPour(progress) {
      const p = clamp(progress, 0, beers.length - 1)
      const first = Math.floor(p)
      const next = Math.min(first + 1, beers.length - 1)
      const blend = smoothstep(p - first,.38,.62)
      for (const property of ['absorption','haze']) {
        nextValue.fromArray(pourOptics[next][property])
        liquid.uniforms[property].value.fromArray(pourOptics[first][property]).lerp(nextValue,blend)
      }
      reverse.map=batchMarks[Math.round(p)]
      foam.color.copy(cream).lerp(tan,smoothstep(p,2.38,2.62))
      wetFoam.color.copy(foam.color)
    },
  }
}

