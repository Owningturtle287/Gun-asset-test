import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseEmbeddedGLB,renderSettings} from '../state.js';
function glb(value) {
  const data = new TextEncoder().encode(JSON.stringify(value));
  const buffer = new ArrayBuffer(20+data.length);
  const v = new DataView(buffer);
  [0x46546c67,2,buffer.byteLength,data.length,0x4e4f534a].forEach((n,i)=>v.setUint32(i*4,n,true));
  new Uint8Array(buffer,20).set(data);
  return buffer;
}
test('reads locally embedded GLB metadata',()=>{
  assert.deepEqual(parseEmbeddedGLB(glb({asset:{version:'2.0'},buffers:[{byteLength:4}]})).asset,{version:'2.0'});
});
test('blocks remote or local external references before loading',()=>{
  for (const uri of ['https://example.test/image.png','//external.test/a.bin','texture.png','blob:other']) {
    assert.throws(()=>parseEmbeddedGLB(glb({images:[{uri}]})),/self-contained/);
  }
});
test('reports truncated or invalid binary and unsupported compression',()=>{
  assert.throws(()=>parseEmbeddedGLB(new ArrayBuffer(10)),/valid GLB/);
  assert.throws(()=>parseEmbeddedGLB(glb({extensionsRequired:['KHR_draco_mesh_compression']})),/unsupported extension/);
});
test('limits iPhone render and shadow budgets',()=>{
  assert.equal(renderSettings('iphone',3).ratio,1.45);
  assert.equal(renderSettings('iphone',1).ratio,1);
  assert.equal(renderSettings('desktop',3).shadowSize,2048);
});
