import * as THREE from 'three';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Construct full Thar 4x4 3D Model Hierarchy
const scene = new THREE.Scene();
scene.name = 'Mahindra_Thar_4x4';

// Materials for assigning names in OBJ
const paintMat = new THREE.MeshStandardMaterial({ name: 'Paint_Body' });
const hardtopMat = new THREE.MeshStandardMaterial({ name: 'MatteBlack_Hardtop' });
const glassMat = new THREE.MeshStandardMaterial({ name: 'Glass_Windshield' });
const darkGlassMat = new THREE.MeshStandardMaterial({ name: 'Glass_DarkTint' });
const plasticMat = new THREE.MeshStandardMaterial({ name: 'Plastic_Black' });
const silverMat = new THREE.MeshStandardMaterial({ name: 'Silver_Machined' });
const rubberMat = new THREE.MeshStandardMaterial({ name: 'Rubber_Tyre' });
const chromeMat = new THREE.MeshStandardMaterial({ name: 'Chrome_Headlight' });

// 1. CHASSIS & LADDER FRAME
const chassisGroup = new THREE.Group();
chassisGroup.name = 'Chassis_Frame';
const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 3.4), plasticMat);
leftRail.position.set(-0.45, 0.48, 0);
const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 3.4), plasticMat);
rightRail.position.set(0.45, 0.48, 0);
const frontAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.48, 16), plasticMat);
frontAxle.rotation.z = Math.PI / 2;
frontAxle.position.set(0, 0.44, 1.25);
const rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.48, 16), plasticMat);
rearAxle.rotation.z = Math.PI / 2;
rearAxle.position.set(0, 0.44, -1.25);
chassisGroup.add(leftRail, rightRail, frontAxle, rearAxle);
scene.add(chassisGroup);

// 2. MAIN BODY TUB & DOORS (Body-Colored Rage Red)
const bodyTub = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.60, 3.50), paintMat);
bodyTub.name = 'Body_Paint';
bodyTub.position.set(0, 0.85, 0);
scene.add(bodyTub);

// Central B-Pillar Frame (Body-Colored Rage Red)
const leftBPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.10), paintMat);
leftBPillar.name = 'BPillar_Left_Paint';
leftBPillar.position.set(-0.82, 1.32, -0.25);
const rightBPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.10), paintMat);
rightBPillar.name = 'BPillar_Right_Paint';
rightBPillar.position.set(0.82, 1.32, -0.25);
scene.add(leftBPillar, rightBPillar);

// 3. TAPERED HOOD & POWER BULGE (Body-Colored Rage Red)
const hoodGroup = new THREE.Group();
hoodGroup.name = 'Hood_Paint';
const hoodMain = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.08, 1.55), paintMat);
hoodMain.name = 'Hood_Main_Paint';
hoodMain.position.set(0, 1.19, 0.975);
const hoodBulge = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 1.35), paintMat);
hoodBulge.name = 'Hood_PowerBulge_Paint';
hoodBulge.position.set(0, 1.25, 0.995);
hoodGroup.add(hoodMain, hoodBulge);

// Hood corner latches
const latchL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.06, 0.04), plasticMat);
latchL.position.set(-0.68, 1.21, 1.475);
const latchR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.06, 0.04), plasticMat);
latchR.position.set(0.68, 1.21, 1.475);
hoodGroup.add(latchL, latchR);
scene.add(hoodGroup);

// 4. WINDSHIELD FRAME & GASKET
const windshieldGroup = new THREE.Group();
windshieldGroup.name = 'Windshield_Assembly';
windshieldGroup.position.set(0, 1.33, 0.05);
windshieldGroup.rotation.x = -0.38;

const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.50, 0.05), paintMat);
wsFrame.name = 'Windshield_Frame_Paint';
const wsGasket = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.42, 0.03), plasticMat);
wsGasket.name = 'Windshield_RubberGasket';
wsGasket.position.z = 0.005;
const wsGlass = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.38, 0.01), glassMat);
wsGlass.name = 'Windshield_Glass';
wsGlass.position.z = 0.015;
windshieldGroup.add(wsFrame, wsGasket, wsGlass);
scene.add(windshieldGroup);

// 5. SOLID MATTE-BLACK HARD-TOP REAR CANOPY (#18191b)
const hardtopGroup = new THREE.Group();
hardtopGroup.name = 'Hardtop_MatteBlack';
hardtopGroup.position.set(0, 1.34, -0.82);

// Roof Top Slab
const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.06, 1.50), hardtopMat);
roofSlab.name = 'Hardtop_Roof_Matte';
roofSlab.position.y = 0.17;

// Rear wall shell
const rearWall = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.32, 0.05), hardtopMat);
rearWall.name = 'Hardtop_RearWall_Matte';
rearWall.position.z = -0.73;

// Side pillars
const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.32, 0.08), hardtopMat);
pillarL.position.set(-0.81, 0, -0.05);
const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.32, 0.08), hardtopMat);
pillarR.position.set(0.81, 0, -0.05);

// Flush dark tinted side windows
const sideWinL = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.28, 0.85), darkGlassMat);
sideWinL.name = 'Window_Side_Left_DarkGlass';
sideWinL.position.set(-0.815, 0, -0.36);
const sideWinR = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.28, 0.85), darkGlassMat);
sideWinR.name = 'Window_Side_Right_DarkGlass';
sideWinR.position.set(0.815, 0, -0.36);

// Tailgate window
const tailgateWin = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.26, 0.02), darkGlassMat);
tailgateWin.name = 'Window_Tailgate_DarkGlass';
tailgateWin.position.set(0, 0.02, -0.74);

hardtopGroup.add(roofSlab, rearWall, pillarL, pillarR, sideWinL, sideWinR, tailgateWin);
scene.add(hardtopGroup);

// 6. FRONT FASCIA: 6-SLOT GRILLE & ROUND LED HEADLAMPS
const fasciaGroup = new THREE.Group();
fasciaGroup.name = 'Front_Fascia_Grille';
fasciaGroup.position.set(0, 0.90, 1.76);

const grilleShroud = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.46, 0.05), paintMat);
grilleShroud.name = 'Grille_Shroud_Paint';
const grilleBacking = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.34), plasticMat);
grilleBacking.position.z = -0.015;

fasciaGroup.add(grilleShroud, grilleBacking);

// 6 Vertical Dark Slats
const slatX = [-0.38, -0.23, -0.08, 0.08, 0.23, 0.38];
slatX.forEach((x, i) => {
  const slat = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.32, 0.03), plasticMat);
  slat.name = `Grille_Slat_${i + 1}`;
  slat.position.set(x, 0, 0.02);
  fasciaGroup.add(slat);
});

// Round Projector Headlamps
[-0.58, 0.58].forEach((hx, idx) => {
  const headlampDish = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.03, 24), chromeMat);
  headlampDish.rotation.x = Math.PI / 2;
  headlampDish.position.set(hx, 0.02, 0);
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), glassMat);
  lens.position.set(hx, 0.02, 0.02);
  fasciaGroup.add(headlampDish, lens);
});
scene.add(fasciaGroup);

// 7. TWO-TONE FRONT BUMPER WITH BRUSHED SILVER SKID INSERT
const bumperGroup = new THREE.Group();
bumperGroup.name = 'Front_Bumper_TwoTone';
bumperGroup.position.set(0, 0.54, 1.84);

const bumperMain = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.22, 0.18), plasticMat);
bumperMain.name = 'Bumper_MatteBlack';

const skidInsert = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.16, 0.04), silverMat);
skidInsert.name = 'SkidPlate_Silver';
skidInsert.rotation.x = 0.22;
skidInsert.position.set(0, -0.12, 0.02);

// Fog lamps
[-0.64, 0.64].forEach((fx) => {
  const fog = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 16), glassMat);
  fog.rotation.x = Math.PI / 2;
  fog.position.set(fx, -0.01, 0.095);
  bumperGroup.add(fog);
});

bumperGroup.add(bumperMain, skidInsert);
scene.add(bumperGroup);

// 8. SLIM TRAPEZOIDAL WHEEL ARCHES
const archMat = plasticMat;
const archPositions = [
  [-0.92, 0.44, 1.25],
  [0.92, 0.44, 1.25],
  [-0.92, 0.44, -1.25],
  [0.92, 0.44, -1.25]
];
archPositions.forEach(([x, y, z], idx) => {
  const arch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.95), archMat);
  arch.name = `WheelArch_Slim_${idx + 1}`;
  arch.position.set(x, y + 0.15, z);
  scene.add(arch);
});

// 9. SIDE RUNNING BOARDS & BADGES
[-0.94, 0.94].forEach((rx) => {
  const step = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 2.05), plasticMat);
  step.position.set(rx, 0.59, 0);
  scene.add(step);
});

// Badges
const badgeTharL = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.04, 0.16), silverMat);
badgeTharL.position.set(-0.88, 1.0, 0.76);
const badgeTharR = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.04, 0.16), silverMat);
badgeTharR.position.set(0.88, 1.0, 0.76);
const badge4x4L = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.05, 0.12), silverMat);
badge4x4L.position.set(-0.88, 1.0, -1.35);
const badge4x4R = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.05, 0.12), silverMat);
badge4x4R.position.set(0.88, 1.0, -1.35);
scene.add(badgeTharL, badgeTharR, badge4x4L, badge4x4R);

// 10. 4 WHEELS & REAR TAILGATE SPARE WHEEL
function createWheelGroup(name, isLeft) {
  const wGroup = new THREE.Group();
  wGroup.name = name;

  // Chunky off-road tyre (outerRadius: 0.44, width: 0.27, rimRadius: 0.25)
  const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.27, 32), rubberMat);
  tyre.rotation.z = Math.PI / 2;
  tyre.name = `${name}_Tyre_CEAT`;

  // Machined silver 5-spoke rim
  const rimFace = new THREE.Mesh(new THREE.CylinderGeometry(0.248, 0.248, 0.02, 24), silverMat);
  rimFace.rotation.z = Math.PI / 2;
  rimFace.position.x = isLeft ? -0.075 : 0.075;
  rimFace.name = `${name}_Rim_5Spoke`;

  // 5 Star spokes
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.17, 0.025), silverMat);
    spoke.position.set(isLeft ? -0.075 : 0.075, Math.sin(a) * 0.12, Math.cos(a) * 0.12);
    spoke.rotation.x = a;
    wGroup.add(spoke);
  }

  // Non-clipping brake disc moved inward along axle
  const brakeDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.015, 20), silverMat);
  brakeDisc.rotation.z = Math.PI / 2;
  brakeDisc.position.x = isLeft ? 0.06 : -0.06;
  brakeDisc.name = `${name}_BrakeDisc_Inward`;

  wGroup.add(tyre, rimFace, brakeDisc);
  return wGroup;
}

const wFL = createWheelGroup('Wheel_FrontLeft', true);
wFL.position.set(-0.90, 0.44, 1.25);
const wFR = createWheelGroup('Wheel_FrontRight', false);
wFR.position.set(0.90, 0.44, 1.25);
const wRL = createWheelGroup('Wheel_RearLeft', true);
wRL.position.set(-0.90, 0.44, -1.25);
const wRR = createWheelGroup('Wheel_RearRight', false);
wRR.position.set(0.90, 0.44, -1.25);

const wSpare = createWheelGroup('Wheel_TailgateSpare', false);
wSpare.rotation.y = Math.PI / 2;
wSpare.position.set(0.05, 0.94, -1.88);

scene.add(wFL, wFR, wRL, wRR, wSpare);

// Export to Wavefront OBJ format
console.log('Generating 3D Wavefront OBJ model for Mahindra Thar 4x4...');
const exporter = new OBJExporter();
const objResult = exporter.parse(scene);

const outputPath = path.resolve(__dirname, '../public/models/thar.obj');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, objResult, 'utf-8');

console.log(`Successfully generated thar.obj at: ${outputPath} (${(objResult.length / 1024).toFixed(1)} KB)`);
