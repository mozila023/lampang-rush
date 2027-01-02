// A single low-resolution mirror pass shared by the river and asphalt.
// The reflected camera looks up from below the road. Layer 1 excludes the floor.
let mirror, reflected, paving
function mirrorTexture(){
 if(!renderer.isWebGLRenderer)return null
 if(!mirror){
  mirror=new THREE.WebGLRenderTarget(480,270)
  reflected=new THREE.PerspectiveCamera()
 }
 return mirror.texture
}
function renderMirror(){
 if(!mirror||!paving)return
 const height=portrait?480:270
 mirror.setSize(Math.round(height*camera.aspect),height)
 camera.updateMatrixWorld()
 reflected.projectionMatrix.copy(camera.projectionMatrix)
 reflected.matrixWorld.copy(camera.matrixWorld)
 reflected.matrixWorld.premultiply(new THREE.Matrix4().makeScale(1,-1,1))
 reflected.matrixAutoUpdate=false
 reflected.matrixWorldAutoUpdate=false
 reflected.matrixWorldInverse.copy(reflected.matrixWorld).invert()
 // Restore winding after the reflection, then undo this flip in the fragment shader.
 for(const i of [1,5,9,13])reflected.projectionMatrix.elements[i]*=-1
 renderer.setRenderTarget(mirror)
 renderer.render(scene,reflected)
 renderer.setRenderTarget(null)
}
function river(geometry){
 const material=new THREE.ShaderMaterial({
  uniforms:{image:{value:mirrorTexture()}},
  vertexShader:`varying vec4 clip;
  varying vec3 pos;
  void main(){pos=position;clip=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=clip;}`,
  fragmentShader:`varying vec4 clip;
  varying vec3 pos;
  uniform sampler2D image;
  void main(){
   vec2 uv=clip.xy/clip.w*vec2(.5,-.5)+.5;
   float wave=sin(pos.z*13.+sin(pos.x*3.))*sin(pos.z*4.+pos.x);
   vec3 sky=texture2D(image,uv+vec2(wave*.008,wave*.022)).rgb;
   gl_FragColor=vec4(mix(vec3(.06,.24,.32),sqrt(max(sky,vec3(0.))),.68+wave*.08),1.);
  }`
 })
 world.add(new THREE.Mesh(geometry,material))
}

function terrain(geometry,color){
 const material=new THREE.ShaderMaterial({
  uniforms:{ground:{value:new THREE.Color(color)},haze:{value:fogRGB()},grain:{value:maps.tarmac}},
  vertexShader:`varying vec3 pos;
   void main(){pos=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 pos;
   uniform vec3 ground,haze;
   uniform sampler2D grain;
   void main(){
    float detail=texture2D(grain,pos.xz*.24).r;
    float variation=texture2D(grain,pos.xz*.024).g;
    float shadow=smoothstep(.1,.85,sin(pos.x*.41+pos.z*.86+detail*5.)+variation);
    vec3 grass=sqrt(ground)*(.28+detail*.65+variation*.43-shadow*.31);
    gl_FragColor=vec4(mix(grass,haze,smoothstep(20.,185.,distance(pos,cameraPosition))),1.);
   }`
 })
 world.add(new THREE.Mesh(geometry,material))
}
