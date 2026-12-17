import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {buildEnvironment} from './environment.js';
import {createDemoAsset} from './demo.js';
import {parseEmbeddedGLB,renderSettings,MAX_GLB_SIZE} from './state.js';

const el=id=>document.getElementById(id);
function disposeObj(obj) {
  const seen=new Set();
  obj.traverse(({geometry,material})=>{
    for (const resource of [geometry,...[material].flat().filter(Boolean).flatMap(m=>[m,...Object.values(m).filter(v=>v?.isTexture)])]) {
      if (resource && !seen.has(resource)) { seen.add(resource); resource.dispose?.(); }
    }
  });
}
export function createReview(viewport, mode) {
  const scene=new THREE.Scene();
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1;
  viewport.prepend(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden','true');
  const room=new RoomEnvironment();
  const pmrem=new THREE.PMREMGenerator(renderer);
  const lighting=pmrem.fromScene(room,.04);
  room.dispose();
  pmrem.dispose();
  scene.environment=lighting.texture;
  const camera=new THREE.PerspectiveCamera(43,1,.05,75);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true;
  controls.maxDistance=12;
  controls.minDistance=.45;
  controls.maxPolarAngle=Math.PI *.51;
  controls.autoRotateSpeed=.8;
  function reset() {
    camera.position.set(2.55,2,4.65);
    controls.target.set(0,1.16,0);
    controls.update();
  }
  reset();
  let stage, key, asset, currentMode=mode, importId=0, diagnostic='lit', materials=new Map();
  const floorLevel=.53;
  const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(.88,.99,floorLevel,56),new THREE.MeshStandardMaterial({color:0x2d373a,metalness:.35,roughness:.46}));
  pedestal.position.y=floorLevel/2;
  pedestal.castShadow=true;pedestal.receiveShadow=true;
  scene.add(pedestal);
  const keyMove=()=>{
    if (!key) return;
    const a=Number(el('light').value)*Math.PI/180;
    key.position.set(-4*Math.sin(a),el('scene').value==='courtyard'?8:5,4*Math.cos(a));
  };
  function setStage() {
    if(stage){scene.remove(stage);disposeObj(stage);stage.traverse(obj=>obj.shadow?.dispose?.());}
    const settings=renderSettings(currentMode,window.devicePixelRatio);
    const courtyard=el('scene').value==='courtyard';
    if (courtyard) {
      stage=buildEnvironment(THREE,scene,{lowDetail:currentMode==='iphone',shadowResolution:settings.shadowSize});
      key=stage.children.find(o=>o.isDirectionalLight);
      scene.environmentIntensity=.62;
    } else {
      scene.background=new THREE.Color(0x263035);
      scene.fog=new THREE.Fog(0x263035,8,23);
      scene.environmentIntensity=1.05;
      stage=new THREE.Group();
      const ground=new THREE.Mesh(new THREE.PlaneGeometry(65,65),new THREE.MeshStandardMaterial({color:0x3c4a4c,roughness:.86}));
      ground.rotation.x=-Math.PI/2;
      ground.receiveShadow=true;
      key=new THREE.DirectionalLight(0xffead8,2.75);
      key.castShadow=true;
      key.shadow.mapSize.set(settings.shadowSize,settings.shadowSize);
      Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.2,far:18});
      key.shadow.normalBias=.018;
      const rim=new THREE.DirectionalLight(0xa2d9ff,1.1);
      rim.position.set(4,3,-4);
      stage.add(ground,key,rim,new THREE.HemisphereLight(0xe4f4ff,0x6b6c72,.8));
      scene.add(stage);
    }
    keyMove();
    el('scene-label').textContent=courtyard?'02 / Sunlit courtyard':'01 / Neutral studio';
  }
  function switchDiagnostic(next) {
    for (const [mesh,original] of materials) {
      if(mesh.material!==original) [mesh.material].flat().forEach(m=>m.dispose());
      mesh.material=original;
      if(next==='wire') mesh.material=new THREE.MeshBasicMaterial({color:0x83e8d7,wireframe:true});
      else if(next==='normal') mesh.material=new THREE.MeshNormalMaterial();
      else if(next==='flat') {
        const map=m=>new THREE.MeshBasicMaterial({color:m.color||0xffffff,map:m.map||null});
        mesh.material=Array.isArray(original)?original.map(map):map(original);
      }
    }
    diagnostic=next;
  }
  function setAsset(next,name,fit) {
    if(asset){switchDiagnostic('lit');scene.remove(asset);disposeObj(asset);}
    materials.clear();
    asset=new THREE.Group();
    asset.add(next);
    if(fit) {
      const box=new THREE.Box3().setFromObject(next);
      const size=box.getSize(new THREE.Vector3());
      const longest=Math.max(size.x,size.y,size.z);
      if(!Number.isFinite(longest)||!longest) throw new Error('No visible model geometry was found.');
      const center=box.getCenter(new THREE.Vector3());
      const scale=1.55/longest;
      next.scale.multiplyScalar(scale);
      next.position.sub(center.multiplyScalar(scale));
      next.position.y+=floorLevel+.04+size.y*scale*.5;
    } else next.position.y=1.23;
    asset.traverse(mesh=>{
      if(!mesh.isMesh) return;
      mesh.castShadow=true;mesh.receiveShadow=true;
      materials.set(mesh,mesh.material);
    });
    scene.add(asset);
    el('asset-name').textContent=name;
    el('demo').disabled=!fit;
    switchDiagnostic(el('diagnostic').value);
  }
  const status=message=>{el('status').textContent=message;};
  const demo=()=>setAsset(createDemoAsset(THREE),'Studio Relay',false);
  demo();
  function resize() {
    const width=viewport.clientWidth,height=viewport.clientHeight;
    if(!width||!height)return;
    renderer.setPixelRatio(renderSettings(currentMode,window.devicePixelRatio).ratio);
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
  }
  const observer=new ResizeObserver(resize); observer.observe(viewport);
  resize();setStage();
  el('scene').addEventListener('change',setStage);
  el('diagnostic').addEventListener('change',e=>switchDiagnostic(e.target.value));
  el('light').addEventListener('input',keyMove);
  el('exposure').addEventListener('input',e=>{renderer.toneMappingExposure=Number(e.target.value);});
  el('reset').addEventListener('click',reset);
  el('spin').addEventListener('click',()=>{
    controls.autoRotate=!controls.autoRotate;
    el('spin').setAttribute('aria-pressed',String(controls.autoRotate));
  });
  el('demo').addEventListener('click',()=>{importId++;demo();status('Default demo restored.');});
  el('asset-file').addEventListener('change',async e=>{
    const file=e.target.files?.[0];
    if(!file)return;
    const id=++importId;
    e.target.value='';
    status('Loading local model…');
    try{
      if(file.size>MAX_GLB_SIZE)throw new Error('This file is larger than 30 MB.');
      const bytes=await file.arrayBuffer();
      parseEmbeddedGLB(bytes);
      const manager=new THREE.LoadingManager();
      manager.setURLModifier(url=>{
        if(!/^(data:|blob:)/i.test(url))throw new Error('External model resources are not allowed.');
        return url;
      });
      const input=await new GLTFLoader(manager).parseAsync(bytes,'');
      if(id!==importId){disposeObj(input.scene);return;}
      const dimensions=new THREE.Box3().setFromObject(input.scene).getSize(new THREE.Vector3());
      if(![dimensions.x,dimensions.y,dimensions.z].every(Number.isFinite) || dimensions.lengthSq()===0) {
        disposeObj(input.scene);throw new Error('No visible model geometry was found.');
      }
      setAsset(input.scene,file.name.replace(/\.glb$/i,''),true);
      reset();
      status('Loaded on this device. Nothing was uploaded.');
    }catch(error){if(id===importId)status(error.message||'That model could not be loaded.');}
  });
  el('capture').addEventListener('click',()=>{
    renderer.render(scene,camera);
    renderer.domElement.toBlob(blob=>{
      if(!blob){status('Screenshot unavailable.');return;}
      const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='studio-review.png';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),2000);
    },'image/png');
  });
  viewport.addEventListener('keydown',e=>{
    const angles={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]};
    if(e.key==='Home'){e.preventDefault();reset();return;}
    if(!angles[e.key])return;
    e.preventDefault();
    const fromTarget=new THREE.Vector3().subVectors(camera.position,controls.target);
    const s=new THREE.Spherical().setFromVector3(fromTarget);
    s.theta+=angles[e.key][0];s.phi=THREE.MathUtils.clamp(s.phi+angles[e.key][1],.03,controls.maxPolarAngle);
    camera.position.copy(controls.target).add(fromTarget.setFromSpherical(s));controls.update();
  });
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{
    if(e.matches){controls.autoRotate=false;el('spin').setAttribute('aria-pressed','false');}
  });
  let frames=0,last=performance.now();
  renderer.setAnimationLoop(now=>{
    controls.update();
    renderer.render(scene,camera);
    if(++frames && now-last>=1000) {
      const fps=Math.round(1000*frames/(now-last)),info=renderer.info.render;
      el('telemetry').textContent=`WebGL 2 · ${fps} FPS · ${info.calls} draw calls · ${info.triangles.toLocaleString()} rendered triangles · ${diagnostic}`;
      last=now;frames=0;
    }
  });
  return {setMode(newMode){currentMode=newMode;resize();setStage();}};
}
