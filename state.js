export const MIN_GLB_SIZE = 20;
export const MAX_GLB_SIZE = 30 * 1024 * 1024;
export function parseEmbeddedGLB(buffer) {
  const view = new DataView(buffer);
  if (view.byteLength < MIN_GLB_SIZE || view.byteLength > MAX_GLB_SIZE ||
      view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2 ||
      view.getUint32(8, true) !== view.byteLength || view.getUint32(16, true) !== 0x4e4f534a) {
    throw new Error('Choose a valid GLB 2.0 file, at most 30 MB.');
  }
  const length = view.getUint32(12, true);
  if (length > view.byteLength - 20) throw new Error('The GLB metadata is truncated.');
  const json = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(new Uint8Array(buffer,20,length)));
  for (const record of [...(json.images || []),...(json.buffers || [])]) {
    if (record.uri && !record.uri.startsWith('data:')) throw new Error('Only self-contained GLBs are accepted. Embed external textures and buffers before importing.');
  }
  if (json.extensionsRequired?.length) {
    const embedded = new Set(['KHR_materials_clearcoat','KHR_materials_ior','KHR_materials_unlit','KHR_texture_transform','KHR_materials_sheen','KHR_materials_transmission','KHR_materials_volume','KHR_materials_specular','KHR_materials_emissive_strength','KHR_mesh_quantization','EXT_mesh_gpu_instancing']);
    if (json.extensionsRequired.some(extension => !embedded.has(extension))) throw new Error('This GLB requires an unsupported extension.');
  }
  return json;
}
export function renderSettings(mode, ratio) {
  return mode === 'iphone' ? {ratio: Math.min(ratio,1.45), shadowSize:1024} : {ratio:Math.min(ratio,2),shadowSize:2048};
}
