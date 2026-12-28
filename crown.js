// Scarlet Crown: texture from the supplied crown still, centre-outward formation as in the reference video.
const NOISE=`float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float ord(vec2 u){return floor((abs(u.x-.5)*1.5+abs(u.y-.55)*.5)*11.)/11.;}`;
// Texture anchor: the lower tips of the centre piece sit on the forehead.
const AY=.43,RATIO=900/1024,bend=x=>-x*x*.9;
export function createCrown(THREE,url){
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(0,1,1,0,-10,10),rig=new THREE.Group();
  scene.add(rig);rig.visible=false;
  const u={map:{value:null},t:{value:0},b:{value:0},g:{value:0},px:{value:3}};
  const blend={transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide};
  const geo=new THREE.PlaneGeometry(1,RATIO,32,1),P=geo.attributes.position;
  for(let i=0;i<P.count;i++){P.setY(i,P.getY(i)+(.5-AY)*RATIO);P.setZ(i,bend(P.getX(i)));}
  rig.add(new THREE.Mesh(geo,new THREE.ShaderMaterial({...blend,uniforms:u,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D map;uniform float t,b,g;varying vec2 v;${NOISE}
    void main(){
      vec2 w=vec2(nz(v*9.+vec2(0.,-t*1.3)),nz(v*9.+vec2(5.,-t)))-.5;
      float front=b*1.18-ord(v),rev=smoothstep(0.,.1,front),keep=smoothstep(g-.12,g+.02,nz(v*16.)*.9+.05);
      vec3 c=texture2D(map,v+w*.006).rgb*rev;
      c+=c*vec3(1.6,.5,.4)*smoothstep(.2,0.,front)*(1.-step(1.,b));
      vec3 fume=texture2D(map,clamp(v+w*.09-vec2(0.,.035),0.,1.)).rgb*rev*nz(v*5.-vec2(0.,t*.9))*.45;
      c=(c*(.92+.12*sin(t*3.+v.y*18.))+fume)*keep*(1.-g);
      c*=smoothstep(.015,.09,max(c.r,max(c.g,c.b)));
      gl_FragColor=vec4(c,clamp(c.r*.78,0.,.85));}`})));
  const points=new THREE.BufferGeometry();let total=0;
  rig.add(Object.assign(new THREE.Points(points,new THREE.ShaderMaterial({...blend,uniforms:u,
    vertexShader:`attribute vec3 seed;uniform float t,b,g,px;varying float a;${NOISE}
    void main(){vec2 v=position.xy;float k=clamp((b*1.35-ord(v))/.3,0.,1.),e=k*k*(3.-2.*k),ang=seed.x*6.283+t*2.;
      vec3 end=vec3(v.x-.5,(v.y-.5+${(.5-AY).toFixed(2)})*${RATIO.toFixed(4)},0.);end.z=-end.x*end.x*.9;
      vec3 from=end+vec3(cos(ang),sin(ang),0.)*(.2+seed.y*.5);
      vec3 p=mix(from,end,e)+vec3(sin(t*2.+seed.y*30.),cos(t*1.7+seed.z*30.),0.)*.012;
      p+=vec3((seed.x-.5)*.5,.2+seed.y*.4,0.)*g*g;
      a=step(.001,b)*(mix(1.,.35*step(.8,seed.z),step(.999,k))*(k>0.?1.:.25)+g)*(1.-g);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=px*(.5+seed.z);}`,
    fragmentShader:'varying float a;void main(){float d=smoothstep(.5,.05,length(gl_PointCoord-.5))*a;gl_FragColor=vec4(vec3(1.,.14,.2)*d,d*.5);}'})),{frustumCulled:false}));
  const img=new Image();
  img.onload=()=>{
    const tx=new THREE.Texture(img);tx.needsUpdate=true;u.map.value=tx;
    const c=document.createElement('canvas');c.width=160;c.height=140;const x=c.getContext('2d');x.drawImage(img,0,0,160,140);
    const d=x.getImageData(0,0,160,140).data,lit=[];
    for(let i=0;i<160*140;i++)if(d[i*4]>110)lit.push([(i%160+.5)/160,1-((i/160|0)+.5)/140]);
    total=Math.min(2600,lit.length);const pos=new Float32Array(total*3),seed=new Float32Array(total*3);
    for(let i=0;i<total;i++){const q=lit[Math.random()*lit.length|0];pos.set([q[0],q[1],0],i*3);seed.set([Math.random(),Math.random(),Math.random()],i*3);}
    points.setAttribute('position',new THREE.BufferAttribute(pos,3));points.setAttribute('seed',new THREE.BufferAttribute(seed,3));
  };img.onerror=()=>{const d=document.getElementById('diag');if(d)d.textContent='Crown image missing: '+url;};img.src=url;
  // eye light: a ring around each iris, hollow so the pupil stays natural
  const eyes=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({...blend,uniforms:{a:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float a;varying vec2 v;void main(){float r=length(v*vec2(1.,1.5))*2.;float k=a*smoothstep(.1,.32,r)*exp(-r*r*5.);gl_FragColor=vec4(vec3(1.,.06,.12)*k*1.3,k*.35);}'}));scene.add(m);return m;});
  const V=(l,i,asp)=>new THREE.Vector3((1-l[i].x)*asp,1-l[i].y,-l[i].z*asp);
  const pos=new THREE.Vector3(),quat=new THREE.Quaternion(),mat=new THREE.Matrix4();let size=0,face=null,seen=-1e9,have=false;
  return{scene,cam,
    state:()=>({build:u.b.value,gone:u.g.value,visible:rig.visible}),
    setFace(lm,now){if(lm){face=lm;seen=now;}},
    update(dt,now,active,asp,heightPx,count){
      const fresh=face&&now-seen<600,on=active&&fresh&&total>0;
      if(on){u.b.value=Math.min(1,u.b.value+dt/2.8);u.g.value=Math.max(0,u.g.value-dt*2);}
      else if(u.b.value){u.g.value=Math.min(1,u.g.value+dt/1.1);if(u.g.value>=1){u.b.value=u.g.value=0;have=false;}}
      u.t.value=(now/1000)%600;u.px.value=Math.max(2,heightPx*.006);
      points.setDrawRange(0,Math.min(total,count));
      rig.visible=u.b.value>0&&fresh;
      if(cam.right!==asp){cam.right=asp;cam.updateProjectionMatrix();}
      if(fresh){
        const L=V(face,234,asp),R=V(face,454,asp);if(R.x<L.x){const s=L.clone();L.copy(R);R.copy(s);}
        const x=R.sub(L),w=x.length(),y=V(face,10,asp).sub(V(face,152,asp));x.normalize();
        y.addScaledVector(x,-y.dot(x)).normalize();
        mat.makeBasis(x,y,new THREE.Vector3().crossVectors(x,y));
        const to=V(face,151,asp),q=new THREE.Quaternion().setFromRotationMatrix(mat);
        const k=have?Math.min(1,.4+to.distanceTo(pos)*18):1;
        pos.lerp(to,k);quat.slerp(q,k);size+=(w*1.45-size)*(have?.35:1);have=true;
        rig.position.copy(pos);rig.quaternion.copy(quat);rig.scale.setScalar(size);
      }
      eyes.forEach((m,i)=>{
        const lit=u.b.value*(1-u.g.value);m.visible=lit>0&&fresh;if(!m.visible)return;
        const [iris,a,b,c,d]=i?[473,362,263,386,374]:[468,33,133,159,145];
        const p=V(face,iris,asp),wide=V(face,a,asp).distanceTo(V(face,b,asp)),open=V(face,c,asp).distanceTo(V(face,d,asp))/(wide||1);
        m.position.set(p.x,p.y,0);m.scale.setScalar(wide*1.15);
        m.material.uniforms.a.value=Math.min(1,lit*1.5)*Math.max(0,Math.min(1,(open-.08)*9));
      });
    }};
}
