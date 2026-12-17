/** Original procedural demonstration prop. All dimensions are arbitrary scene units. */
export function createDemoAsset(THREE) {
  const relay = new THREE.Group();
  relay.name = 'Studio Relay';

  const mat = (name, params) => new THREE.MeshStandardMaterial({name, ...params});
  const enamel = mat('Midnight navy enamel', {
    color: 0x254870, roughness: 0.35, metalness: 0.4
  });
  const graphite = mat('Graphite shell', {
    color: 0x202832, roughness: 0.67, metalness: 0.1
  });
  const rubber = mat('Soft overmold', {color: 0x0a1019, roughness: 0.9});
  const alloy = mat('Satin alloy', {color: 0x8fa4b6, roughness: 0.39, metalness: 0.76});
  const glass = mat('Tinted indicator window', {color: 0x095267, roughness: 0.19, metalness: 0.35});
  const status = mat('Cyan status phosphor', {
    color: 0x35c6cf, emissive: 0x00a5b9, emissiveIntensity: 1.45, roughness: 0.25
  });

  function mesh(name, geometry, material, x=0,y=0,z=0) {
    const object = new THREE.Mesh(geometry, material);
    object.name = name;
    object.position.set(x,y,z);
    object.castShadow = true;
    object.receiveShadow = true;
    relay.add(object);
    return object;
  }

  // Rounded rectangular outlines use true edge bevels for grazing-light inspection.
  function shell(name, w, h, depth, corner, bevel, material, x=0,y=0,z=0) {
    const shape = new THREE.Shape();
    const a=w/2, b=h/2, r=corner;
    shape.moveTo(-a+r,-b);
    shape.lineTo(a-r,-b); shape.quadraticCurveTo(a,-b,a,-b+r);
    shape.lineTo(a,b-r); shape.quadraticCurveTo(a,b,a-r,b);
    shape.lineTo(-a+r,b); shape.quadraticCurveTo(-a,b,-a,b-r);
    shape.lineTo(-a,-b+r); shape.quadraticCurveTo(-a,-b,-a+r,-b);
    const geometry = new THREE.ExtrudeGeometry(shape,{
      depth, bevelEnabled: true, bevelSize:bevel, bevelThickness:bevel,
      bevelSegments:2, curveSegments:6, steps:1
    });
    geometry.translate(0,0,-depth/2);
    return mesh(name,geometry,material,x,y,z);
  }

  shell('Enclosure gasket', 0.98, 1.22, 0.27, 0.12, 0.06, rubber);
  shell('Blue front enclosure', 0.93, 1.16, 0.105, 0.1, 0.037, enamel, 0,0,0.17);
  shell('Graphite rear enclosure', 0.93, 1.16, 0.07, 0.105, 0.036, graphite, 0,0,-0.17);
  shell('Inset fascia', 0.7, 0.73, 0.053, 0.08, 0.02, graphite, 0,0.14,0.246);
  shell('Satin display surround', 0.605, 0.34, 0.035, 0.065, 0.015, alloy, 0,0.247,0.288);
  shell('Indicator glass', 0.56, 0.29, 0.026, 0.053, 0.012, glass, 0,0.247,0.32);

  // This fixed graph is the display artwork, not a simulation measurement.
  [0.042,0.068,0.108,0.075,0.055,0.084,0.127].forEach((height,index) => {
    shell('Display graph bar',0.033,height,0.004,0.008,0.003,status,
      -0.207+0.052*index,0.198+height/2,0.343);
  });
  shell('Status strip',0.31,0.015,0.007,0.006,0.005,status,0,-0.078,0.298);
  shell('Soft menu pad',0.44,0.135,0.06,0.055,0.019,rubber,0,-0.342,0.258);
  for (const [x,y] of [[-0.395,-0.49],[0.395,-0.49],[-0.392,0.49],[0.392,0.49]]) {
    const insert = mesh('Panel fastener',new THREE.CylinderGeometry(0.026,0.029,0.018,12),alloy,x,y,0.255);
    insert.rotation.x=Math.PI/2;
    const slot = mesh('Fastener slot',new THREE.BoxGeometry(0.031,0.005,0.003),graphite,x,y,0.265);
    slot.rotation.z=x>0 ? 0.35 : -0.55;
  }
  for (const side of [-1,1]) {
    for (let i=0;i<5;i++) {
      // Raised ribs give a repeatable roughness/edge response alongside the enamel.
      shell('Molded grip rib',0.048,0.018,0.14,0.007,0.008,graphite,side*0.535,-0.226+i*0.052,0);
    }
  }
  shell('Rear service plate',0.61,0.64,0.034,0.07,0.017,alloy,0,-0.058,-0.237);
  for (let i=0;i<9;i++) {
    const length=0.24+(i%3)*0.045;
    mesh('Brushed rear stripe',new THREE.BoxGeometry(length,0.004,0.002),graphite,
      0,-0.304+i*0.014,-0.273);
  }
  shell('Rear identification inlay',0.342,0.075,0.008,0.02,0.006,enamel,0,0.12,-0.282);
  return relay;
}
