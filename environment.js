// Original courtyard set; caller owns the renderer and camera.
export function buildEnvironment(THREE, scene, options = {}) {
  const group = new THREE.Group();
  group.name = 'Cobbled courtyard';
  scene.add(group);
  if (options.background !== false) {
    scene.background = new THREE.Color(0xc7dbe5);
    scene.fog = new THREE.Fog(0xc7dbe5, 13, 38);
  }

  const sunshine = new THREE.DirectionalLight(0xffe0b1, 2.8);
  sunshine.position.set(-4, 8, 5);
  if (options.shadows !== false) {
    sunshine.castShadow = true;
    Object.assign(sunshine.shadow.camera, {
      left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 28
    });
    const mapSize = options.shadowResolution === 2048 ? 2048 : 1024;
    sunshine.shadow.mapSize.set(mapSize, mapSize);
    sunshine.shadow.bias = -0.00015;
    sunshine.shadow.normalBias = 0.022;
  }
  group.add(sunshine, new THREE.HemisphereLight(0xe2f4ff, 0x978974, 2.05));

  const boxes = [], stones = [], panes = [], irons = [], leaves = [], caps = [], globes = [];
  const put = (batch, x,y,z, sx,sy,sz, color, yaw=0) => batch.push([x,y,z,sx,sy,sz,color,yaw]);
  const box = (x,y,z,sx,sy,sz,c) => put(boxes,x,y,z,sx,sy,sz,c);
  let seed = 250319;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const pick = list => list[Math.floor(rand() * list.length)];

  // Narrow seams, varied slabs and a shallow kerb produce detail at close range.
  box(0,-0.13,0, 17,0.24,23, 0x8f8778);
  const paving = [0xbbada0,0xbfb4a2,0xd0c2ad,0xb3aa9d,0xc0b7aa,0xd6cbb9,0xb6a999,0xa79d91];
  const step = options.lowDetail ? 0.55 : 0.36;
  for (let iz = 0; iz * step < 17; iz++) {
    for (let ix = 0; ix * step < 13; ix++) {
      const x = -6.5 + (ix+(iz%2)*0.5)*step;
      const z = -7 + iz*step;
      const y = 0.01 + rand() * 0.012;
      put(stones,x,y,z,step*(0.86+rand()*0.10),0.045,step*(0.85+rand()*0.10),
        pick(paving), (rand()-0.5)*0.09);
    }
  }
  for (const side of [-1, 1]) {
    box(side*5.65,0.02,-1.2,1.32,0.13,13,0xbdb3a2);
    for (let i=0;i<16;i++) box(side*4.93,0.07,-7.2+i*0.78,0.15,0.14,0.75,0xd1c7b4);
  }

  const wallColors = [0xc8b39c,0xddc9ac,0xc0bbb2,0xd5c3a3,0xbdada0];
  const blueColors = [0x1e475d,0x285e76,0x244e64,0x35657a,0x305267];
  const glassColors = [0x365664,0x3b5661,0x304953,0x566b71];
  for (let i=0;i<5;i++) {
    const x = (i-2)*2.64, height = [5.8,6.5,6.1,6.9,6.2][i];
    box(x,height/2,-7.55,2.60,height,1.25,wallColors[i]);
    box(x,height,-7.47,2.66,0.15,1.44,0x8e8170);
    box(x,2.20,-6.86,2.63,0.15,0.23,0xe6d4b9);
    box(x,4.36,-6.89,2.62,0.10,0.19,0xd4c3ad);
    box(x-1.26,1,-6.86,0.17,2,0.19,0xc8b7a2);
    box(x,1.17,-6.84,2.28,2.01,0.24,blueColors[i]);
    box(x,2.01,-6.66,2.37,0.23,0.14,blueColors[i]);
    for (const w of [-0.72,0,0.72]) {
      put(panes,x+w,1.18,-6.71,0.62,1.31,0.035,pick(glassColors));
      box(x+w,1.36,-6.68,0.62,0.043,0.04,blueColors[i]);
      box(x+w,1.18,-6.68,0.053,1.32,0.04,blueColors[i]);
      box(x+w,0.49,-6.66,0.64,0.085,0.065,blueColors[i]);
    }
    for (let floor=0;floor<2;floor++) {
      for (const offset of [-0.63,0.63]) {
        const wy = 3.17 + floor*1.55;
        box(x+offset,wy,-6.88,0.83,1.18,0.19,0xc5b39e);
        put(panes,x+offset,wy,-6.77,0.62,0.96,0.034,pick(glassColors));
        box(x+offset,wy,-6.74,0.042,0.96,0.04,0xcfc9b8);
        box(x+offset,wy-0.07,-6.74,0.65,0.045,0.04,0xcfc9b8);
        box(x+offset,wy-0.56,-6.72,0.88,0.10,0.25,0xe0cbb3);
        box(x+offset,wy+0.55,-6.76,0.84,0.11,0.18,0xe0cbb3);
      }
    }
    for(let q=0;q<10;q++) {
      const y=0.35+q*0.59;
      box(x+1.24,y,-6.88,0.20+(q%2)*0.09,0.20,0.14,0xd4c4ad);
    }
  }
  // Short side wings frame the approach without enclosing the review camera.
  for (const side of [-1,1]) {
    box(side*6.55,2.4,-3.5,0.94,4.8,7.1,0xc3b39d);
    box(side*6.4,4.78,-3.5,1.18,0.16,7.17,0x938775);
    box(side*6.03,0.23,-3.5,0.20,0.38,7.1,0xa69a8c);
    for(let i=0;i<4;i++) {
      const z=-6.5+i*1.55;
      box(side*6.05,1.28,z,0.16,1.87,1.10,0x457080);
      put(panes,side*5.95,1.39,z,0.04,1.36,0.83,0x43616c);
      box(side*5.94,1.41,z,0.075,0.035,0.88,0x4c7280);
      box(side*5.94,1.40,z,0.075,1.39,0.05,0x4c7280);
      box(side*5.91,0.64,z,0.31,0.09,1.17,0xc9b8a0);
      box(side*6.02,3.33,z,0.15,1.1,0.82,0xe2d1b7);
      put(panes,side*5.93,3.34,z,0.035,0.82,0.62,0x587580);
      box(side*5.91,3.34,z,0.04,0.81,0.04,0xd8cab1);
    }
  }

  const ink = 0x283135;
  for (const [x,z] of [[-4.6,-4.5],[4.7,-5.7],[-4.7,1.2],[4.7,-0.9]]) {
    put(irons,x,1.46,z,0.065,2.86,0.065,ink);
    put(irons,x,0.19,z,0.17,0.36,0.17,ink);
    put(caps,x,2.86,z,0.12,0.12,0.12,ink);
    put(globes,x,3.02,z,0.127,0.19,0.127,0xf0d8ad);
    put(caps,x,3.25,z,0.19,0.18,0.19,ink);
    put(globes,x,3.37,z,0.037,0.045,0.037,ink);
  }
  for (const x of [-4.35,4.35]) {
    for (const z of [-6.22,-3.52,-1.18,1.60]) {
      put(irons,x,0.34,z,0.07,0.65,0.07,ink);
      put(globes,x,0.69,z,0.075,0.070,0.075,ink);
    }
  }
  for (const [x,z] of [[-3.8,-5.9],[3.8,-5.82],[5.43,-3.45],[-5.46,-2.65]]) {
    box(x,0.25,z,0.80,0.47,0.61,0x9b7c5e);
    box(x,0.50,z,0.86,0.12,0.66,0xb19072);
    for(let i=0;i<17;i++) {
      const k=0.085+rand()*0.13;
      put(leaves,x+(rand()-0.5)*0.63,0.62+rand()*0.38,z+(rand()-0.5)*0.44,k,k,k,
        pick([0x3c5633,0x50653d,0x5c7442,0x6c784c,0x7a8853]),rand()*6);
    }
  }

  const stamp = new THREE.Object3D();
  const tint = new THREE.Color();
  const unitBox = new THREE.BoxGeometry(1,1,1);
  const make = (rows, geo, roughness, metalness, casts, receives) => {
    const material = new THREE.MeshStandardMaterial({roughness,metalness});
    const mesh = new THREE.InstancedMesh(geo,material,rows.length);
    rows.forEach(([x,y,z,sx,sy,sz,c,yaw],i) => {
      stamp.position.set(x,y,z);
      stamp.rotation.set(0,yaw,0);
      stamp.scale.set(sx,sy,sz);
      stamp.updateMatrix();
      mesh.setMatrixAt(i,stamp.matrix);
      mesh.setColorAt(i,tint.setHex(c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.castShadow = casts && options.shadows !== false;
    mesh.receiveShadow = receives;
    group.add(mesh);
  };
  // Only coarse architecture contributes to shadow depth; ornamental details receive shadows.
  const coarse = row => row[4] >= 4 && row[3] >= 0.94 && row[5] >= 1.25;
  make(boxes.filter(row => coarse(row)), unitBox, 0.88, 0, true, true);
  make(boxes.filter(row => !coarse(row)), unitBox, 0.88, 0, false, true);
  make(stones,unitBox,0.97,0,false,true);
  make(panes,unitBox,0.42,0.13,false,true);
  make(irons,new THREE.CylinderGeometry(1,1,1,8),0.52,0.26,true,true);
  make(caps,new THREE.ConeGeometry(1,1,4),0.60,0.20,true,true);
  make(globes,new THREE.IcosahedronGeometry(1,0),0.72,0.06,false,true);
  make(leaves,new THREE.IcosahedronGeometry(1,0),1,0,true,true);
  return group;
}
