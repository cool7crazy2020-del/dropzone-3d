import * as THREE from 'three';
import './style.css';

const $ = (id) => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc5cb);
scene.fog = new THREE.Fog(0x9bc5cb, 75, 230);
const camera = new THREE.PerspectiveCamera(68, innerWidth/innerHeight, .1, 500);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe4f5ff,0x536c43,2.1));
const sun = new THREE.DirectionalLight(0xfff1d5,3.1);
sun.position.set(-55,90,45); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-100;sun.shadow.camera.right=100;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;scene.add(sun);

const mat=(color,roughness=.9)=>new THREE.MeshStandardMaterial({color,roughness});
const grass=mat(0x65934f), darkGrass=mat(0x426f42), sand=mat(0xc5ad79), bark=mat(0x765039), leaf=mat(0x34734b), leaf2=mat(0x5c9a50), stone=mat(0x77847b), roof=mat(0x9b684b), wall=mat(0xe1d1aa), blue=mat(0x5f9db4), yellow=mat(0xe7c85e);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(420,420),grass);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const island=new THREE.Mesh(new THREE.CylinderGeometry(112,118,8,64),sand);island.position.y=-4;island.receiveShadow=true;scene.add(island);
const water=new THREE.Mesh(new THREE.PlaneGeometry(900,900),new THREE.MeshStandardMaterial({color:0x3b9aa8,roughness:.35,metalness:.1}));water.rotation.x=-Math.PI/2;water.position.y=-8.2;scene.add(water);

function box(x,y,z,sx,sy,sz,material,shadow=true){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m}
function tree(x,z,s=1){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.25*s,.4*s,3*s,7),bark);trunk.position.set(x,1.5*s,z);trunk.castShadow=true;scene.add(trunk);for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry((2.1-i*.22)*s,3.4*s,7),i===1?leaf2:leaf);crown.position.set(x,(3.3+i*1.15)*s,z);crown.castShadow=true;scene.add(crown)}}
function house(x,z,scale=1,color=wall){box(x,2*scale,z,9*scale,4*scale,8*scale,color);const r=new THREE.Mesh(new THREE.ConeGeometry(7*scale,3*scale,4),roof);r.rotation.y=Math.PI/4;r.position.set(x,5.4*scale,z);r.castShadow=true;scene.add(r);box(x,1.1*scale,z+4.05*scale,1.4*scale,2.2*scale,.15*scale,mat(0x51402e));for(let side of [-1,1])box(x+side*2.6*scale,2.5*scale,z+4.1*scale,1.5*scale,1.2*scale,.12*scale,blue,false)}
// Rolling green hills
for(let i=0;i<18;i++){const a=i/18*Math.PI*2,r=65+(i%3)*9;const h=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),darkGrass);h.scale.set(16+(i%4)*3,3+(i%3),11+(i%5));h.position.set(Math.cos(a)*r,-1,Math.sin(a)*r);h.castShadow=true;scene.add(h)}
// Named POIs and structures
house(-28,-20,1.25);house(-39,-12,.9,yellow);house(35,28,1.35);house(45,35,.85,wall);house(5,-54,1.15,blue);house(14,-47,.8);
for(let i=0;i<95;i++){const a=Math.random()*Math.PI*2,r=18+Math.random()*86,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<20&&Math.abs(z)<20)continue;tree(x,z,.65+Math.random()*.7)}
// Rocks and a small stream
for(let i=0;i<30;i++){const a=Math.random()*Math.PI*2,r=15+Math.random()*85;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.6+Math.random()*1.4,0),stone);rock.position.set(Math.cos(a)*r,.5,Math.sin(a)*r);rock.rotation.set(Math.random(),Math.random(),Math.random());rock.castShadow=true;scene.add(rock)}
// Player
const player=new THREE.Group();scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,.95,4,8),mat(0x293b4a));body.position.y=1.25;body.castShadow=true;player.add(body);
const chest=new THREE.Mesh(new THREE.BoxGeometry(.9,.5,.5),mat(0xb9f36a));chest.position.set(0,1.45,.03);player.add(chest);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),mat(0xd7a77e));head.position.y=2.15;head.castShadow=true;player.add(head);
const legs=[];for(const x of [-.27,.27]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.65,3,6),mat(0x26313a));leg.position.set(x,.45,0);player.add(leg);legs.push(leg)}
const gun=box(.55,1.5,-.35,.18,.18,1.15,mat(0x30383b),false);gun.rotation.x=-.08;player.position.set(0,0,8);
const keys={};let yaw=0,pitch=-.12,velY=0,onGround=true,health=100,shield=50,ammo=30,reserve=120,alive=12,kills=0,playing=false,reloading=false,stormRadius=105,stormTick=0,lastShot=0,damageFlash=0;
const bots=[],loot=[],bullets=[];
function makeBot(x,z){const g=new THREE.Group();const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,4,8),mat([0xc45f4b,0x7865b7,0xd2a64d][Math.floor(Math.random()*3)]));torso.position.y=1.15;torso.castShadow=true;g.add(torso);const h=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),mat(0xc99c78));h.position.y=2;g.add(h);g.position.set(x,0,z);scene.add(g);bots.push({group:g,hp:100,cooldown:1+Math.random()*2,phase:Math.random()*6,alive:true})}
for(let i=0;i<11;i++){const a=i/11*Math.PI*2,r=27+Math.random()*50;makeBot(Math.cos(a)*r,Math.sin(a)*r)}
function makeLoot(x,z,type){const color=type==='shield'?0x55caff:type==='ammo'?0xe4c95c:0xb9f36a;const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.55),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.35}));mesh.position.set(x,.8,z);mesh.castShadow=true;scene.add(mesh);loot.push({mesh,type})}
for(let i=0;i<24;i++){const a=Math.random()*Math.PI*2,r=12+Math.random()*75;makeLoot(Math.cos(a)*r,Math.sin(a)*r,['ammo','shield','health'][i%3])}
const storm=new THREE.Mesh(new THREE.TorusGeometry(stormRadius,.35,8,160),new THREE.MeshBasicMaterial({color:0x8ee8ff,transparent:true,opacity:.85}));storm.rotation.x=Math.PI/2;storm.position.y=.3;scene.add(storm);
const clock=new THREE.Clock();const raycaster=new THREE.Raycaster();
const direction=new THREE.Vector3();
function showMessage(text){$('message').textContent=text;$('message').classList.add('show');setTimeout(()=>$('message').classList.remove('show'),1200)}
function updateHud(){$('health').textContent=Math.max(0,Math.round(health));$('shield').textContent=Math.max(0,Math.round(shield));$('healthbar').style.width=Math.max(0,health)+'%';$('shieldbar').style.width=Math.max(0,shield/100*100)+'%';$('ammo').textContent=ammo;$('alive').textContent='● '+alive+' ALIVE';$('phase').textContent='STORM '+String(Math.min(9,1+Math.floor(stormTick/35))).padStart(2,'0')}
function endMatch(win){playing=false;document.exitPointerLock?.();$('hud').classList.add('hidden');$('end-screen').classList.remove('hidden');$('end-title').textContent=win?'VICTORY ROYALE':'ELIMINATED';$('end-copy').textContent=win?'You own this island. Nice work.':'You were eliminated — drop back in and try again.'}
function hitPlayer(amount){let n=amount;if(shield>0){const d=Math.min(shield,n);shield-=d;n-=d}health=Math.max(0,health-n);updateHud();if(health<=0)endMatch(false)}
function shoot(){if(!playing||reloading||performance.now()-lastShot<145)return;if(ammo<=0){showMessage('OUT OF AMMO — PRESS R');return}lastShot=performance.now();ammo--;updateHud();camera.getWorldDirection(direction);raycaster.set(camera.position,direction);const targets=bots.filter(b=>b.alive).map(b=>b.group.children[0]);const hits=raycaster.intersectObjects(targets,false);if(hits.length){const bot=bots.find(b=>b.group.children.includes(hits[0].object));if(bot){bot.hp-=34;showMessage('HIT +34');if(bot.hp<=0){bot.alive=false;scene.remove(bot.group);alive--;kills++;$('feed').innerHTML='<div>ELIMINATION +1</div>'+$('feed').innerHTML;makeLoot(bot.group.position.x,bot.group.position.z,'ammo');if(alive<=1)endMatch(true)}}}else{const flash=new THREE.Mesh(new THREE.SphereGeometry(.12,6,6),yellow);flash.position.copy(camera.position).addScaledVector(direction,24);scene.add(flash);setTimeout(()=>scene.remove(flash),80)}}
function reload(){if(reloading||ammo===30||reserve<=0||!playing)return;reloading=true;showMessage('RELOADING');setTimeout(()=>{const n=Math.min(30-ammo,reserve);ammo+=n;reserve-=n;reloading=false;updateHud()},1050)}
function pickup(){let best=null,dist=3;for(const item of loot){const d=item.mesh.position.distanceTo(player.position);if(d<dist){dist=d;best=item}}if(!best){showMessage('NOTHING NEARBY');return}if(best.type==='shield'){shield=Math.min(100,shield+25);showMessage('SHIELD +25')}else if(best.type==='health'){health=Math.min(100,health+25);showMessage('HEALTH +25')}else{reserve+=30;showMessage('AMMO +30')}scene.remove(best.mesh);loot.splice(loot.indexOf(best),1);updateHud()}
function setCamera(dt){const target=new THREE.Vector3(player.position.x,player.position.y+2.15,player.position.z);const offset=new THREE.Vector3(Math.sin(yaw)*6,2.5+pitch*3,Math.cos(yaw)*6);camera.position.lerp(target.clone().add(offset),1-Math.pow(.001,dt));camera.lookAt(target)}
function update(dt){if(!playing)return;const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));const move=new THREE.Vector3();if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);if(move.lengthSq())move.normalize();const speed=keys.ShiftLeft?13:8;player.position.addScaledVector(move,speed*dt);player.position.x=THREE.MathUtils.clamp(player.position.x,-103,103);player.position.z=THREE.MathUtils.clamp(player.position.z,-103,103);player.rotation.y=yaw;if(keys.Space&&onGround){velY=8;onGround=false}velY-=22*dt;player.position.y+=velY*dt;if(player.position.y<=0){player.position.y=0;velY=0;onGround=true}legs.forEach((l,i)=>l.rotation.x=move.lengthSq()?Math.sin(clock.elapsedTime*12+i*Math.PI)*.65:0);setCamera(dt);
for(const bot of bots){if(!bot.alive)continue;const dx=player.position.x-bot.group.position.x,dz=player.position.z-bot.group.position.z,d=Math.hypot(dx,dz);bot.phase+=dt*2;if(d>8){bot.group.position.x+=dx/d*dt*2.3;bot.group.position.z+=dz/d*dt*2.3}bot.group.rotation.y=Math.atan2(dx,dz);bot.group.position.y=Math.abs(Math.sin(bot.phase))*.06;bot.cooldown-=dt;if(d<27&&bot.cooldown<=0){bot.cooldown=2.1+Math.random()*1.8;hitPlayer(3+Math.random()*4)}} 
for(const item of loot)item.mesh.rotation.y+=dt*1.4;
stormTick+=dt;stormRadius=Math.max(23,105-stormTick*.55);storm.scale.setScalar(stormRadius/105);storm.geometry.dispose();storm.geometry=new THREE.TorusGeometry(stormRadius,.35,8,160);if(Math.hypot(player.position.x,player.position.z)>stormRadius){damageFlash+=dt;if(damageFlash>.8){damageFlash=0;hitPlayer(4);showMessage('RETURN TO THE SAFE ZONE')}}else damageFlash=0;
if(Math.floor(stormTick/35)>Math.floor((stormTick-dt)/35))showMessage('THE STORM IS CLOSING');if(alive===1)endMatch(true);updateHud()}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera)}
animate();
window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyR')reload();if(e.code==='KeyE')pickup();if(e.code==='Space')e.preventDefault()});
window.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement&&playing){yaw-=e.movementX*.0022;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0018,-.55,.35)}});
window.addEventListener('mousedown',e=>{if(e.button===0&&playing){if(document.pointerLockElement!==renderer.domElement)renderer.domElement.requestPointerLock?.();shoot()}});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
function start(){health=100;shield=50;ammo=30;reserve=120;alive=12;kills=0;stormTick=0;stormRadius=105;player.position.set(0,0,8);for(const b of bots){b.alive=true;b.hp=100;scene.add(b.group);const a=Math.random()*Math.PI*2,r=30+Math.random()*55;b.group.position.set(Math.cos(a)*r,0,Math.sin(a)*r)}for(const l of loot)scene.remove(l.mesh);loot.length=0;for(let i=0;i<24;i++){const a=Math.random()*Math.PI*2,r=12+Math.random()*75;makeLoot(Math.cos(a)*r,Math.sin(a)*r,['ammo','shield','health'][i%3])}reloading=false;playing=true;$('start-screen').classList.add('hidden');$('end-screen').classList.add('hidden');$('hud').classList.remove('hidden');updateHud();renderer.domElement.requestPointerLock?.();showMessage('DROP IN — GOOD LUCK')}
$('play').addEventListener('click',start);$('again').addEventListener('click',start);
setTimeout(()=>{$('loading').style.opacity='0';setTimeout(()=>$('loading').remove(),550)},800);
