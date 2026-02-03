// Procedural humanoid model with animated bones
// Uses basic shapes (capsules, spheres) to create a simple figure

import * as THREE from 'three'

export interface BoneAngles {
  // Upper body
  leftShoulder: { x: number; y: number; z: number }
  rightShoulder: { x: number; y: number; z: number }
  leftElbow: { x: number; y: number; z: number }
  rightElbow: { x: number; y: number; z: number }
  
  // Spine
  spine: { x: number; y: number; z: number }
  chest: { x: number; y: number; z: number }
  neck: { x: number; y: number; z: number }
  
  // Lower body
  leftHip: { x: number; y: number; z: number }
  rightHip: { x: number; y: number; z: number }
  leftKnee: { x: number; y: number; z: number }
  rightKnee: { x: number; y: number; z: number }
}

export function getDefaultPose(): BoneAngles {
  return {
    leftShoulder: { x: 0, y: 0, z: 0 },
    rightShoulder: { x: 0, y: 0, z: 0 },
    leftElbow: { x: 0, y: 0, z: 0 },
    rightElbow: { x: 0, y: 0, z: 0 },
    spine: { x: 0, y: 0, z: 0 },
    chest: { x: 0, y: 0, z: 0 },
    neck: { x: 0, y: 0, z: 0 },
    leftHip: { x: 0, y: 0, z: 0 },
    rightHip: { x: 0, y: 0, z: 0 },
    leftKnee: { x: 0, y: 0, z: 0 },
    rightKnee: { x: 0, y: 0, z: 0 },
  }
}

export class HumanoidModel {
  public root: THREE.Group
  
  // Bones (pivot points)
  private bones: Record<string, THREE.Object3D> = {}
  
  // Body parts (meshes)
  private parts: Record<string, THREE.Mesh> = {}
  
  // Material
  private material: THREE.MeshStandardMaterial
  
  constructor() {
    this.root = new THREE.Group()
    this.root.position.y = 0
    
    // Create skin material
    this.material = new THREE.MeshStandardMaterial({
      color: 0x4f9eff,
      roughness: 0.5,
      metalness: 0.1,
    })
    
    this.buildBody()
  }
  
  private createCapsule(radiusTop: number, radiusBottom: number, height: number): THREE.BufferGeometry {
    // Use cylinder with hemisphere caps approximation
    const cylinder = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 16, 1)
    return cylinder
  }
  
  private createLimb(length: number, radius: number): THREE.Mesh {
    const geometry = this.createCapsule(radius, radius, length)
    const mesh = new THREE.Mesh(geometry, this.material)
    mesh.castShadow = true
    mesh.receiveShadow = true
    return mesh
  }
  
  private buildBody(): void {
    // === PELVIS (root of skeleton) ===
    const pelvis = new THREE.Group()
    pelvis.position.y = 1.0 // Standing height
    this.root.add(pelvis)
    this.bones['pelvis'] = pelvis
    
    // Pelvis mesh
    const pelvisMesh = this.createLimb(0.15, 0.12)
    pelvisMesh.position.y = 0
    pelvis.add(pelvisMesh)
    this.parts['pelvis'] = pelvisMesh
    
    // === SPINE ===
    const spine = new THREE.Group()
    spine.position.y = 0.1
    pelvis.add(spine)
    this.bones['spine'] = spine
    
    // Torso mesh (lower)
    const torsoLower = this.createLimb(0.25, 0.13)
    torsoLower.position.y = 0.125
    spine.add(torsoLower)
    this.parts['torsoLower'] = torsoLower
    
    // === CHEST ===
    const chest = new THREE.Group()
    chest.position.y = 0.25
    spine.add(chest)
    this.bones['chest'] = chest
    
    // Torso mesh (upper)
    const torsoUpper = this.createLimb(0.3, 0.15)
    torsoUpper.position.y = 0.15
    chest.add(torsoUpper)
    this.parts['torsoUpper'] = torsoUpper
    
    // === NECK ===
    const neck = new THREE.Group()
    neck.position.y = 0.35
    chest.add(neck)
    this.bones['neck'] = neck
    
    // Neck mesh
    const neckMesh = this.createLimb(0.1, 0.05)
    neckMesh.position.y = 0.05
    neck.add(neckMesh)
    this.parts['neck'] = neckMesh
    
    // === HEAD ===
    const headGeometry = new THREE.SphereGeometry(0.12, 16, 16)
    const head = new THREE.Mesh(headGeometry, this.material)
    head.position.y = 0.2
    head.castShadow = true
    neck.add(head)
    this.parts['head'] = head
    
    // === LEFT ARM ===
    // Left shoulder joint
    const leftShoulder = new THREE.Group()
    leftShoulder.position.set(-0.2, 0.25, 0)
    chest.add(leftShoulder)
    this.bones['leftShoulder'] = leftShoulder
    
    // Left upper arm
    const leftUpperArm = this.createLimb(0.25, 0.04)
    leftUpperArm.position.y = -0.125
    leftShoulder.add(leftUpperArm)
    this.parts['leftUpperArm'] = leftUpperArm
    
    // Left elbow joint
    const leftElbow = new THREE.Group()
    leftElbow.position.y = -0.25
    leftShoulder.add(leftElbow)
    this.bones['leftElbow'] = leftElbow
    
    // Left forearm
    const leftForearm = this.createLimb(0.22, 0.035)
    leftForearm.position.y = -0.11
    leftElbow.add(leftForearm)
    this.parts['leftForearm'] = leftForearm
    
    // Left hand (sphere)
    const leftHandGeometry = new THREE.SphereGeometry(0.04, 8, 8)
    const leftHand = new THREE.Mesh(leftHandGeometry, this.material)
    leftHand.position.y = -0.24
    leftHand.castShadow = true
    leftElbow.add(leftHand)
    this.parts['leftHand'] = leftHand
    
    // === RIGHT ARM ===
    // Right shoulder joint
    const rightShoulder = new THREE.Group()
    rightShoulder.position.set(0.2, 0.25, 0)
    chest.add(rightShoulder)
    this.bones['rightShoulder'] = rightShoulder
    
    // Right upper arm
    const rightUpperArm = this.createLimb(0.25, 0.04)
    rightUpperArm.position.y = -0.125
    rightShoulder.add(rightUpperArm)
    this.parts['rightUpperArm'] = rightUpperArm
    
    // Right elbow joint
    const rightElbow = new THREE.Group()
    rightElbow.position.y = -0.25
    rightShoulder.add(rightElbow)
    this.bones['rightElbow'] = rightElbow
    
    // Right forearm
    const rightForearm = this.createLimb(0.22, 0.035)
    rightForearm.position.y = -0.11
    rightElbow.add(rightForearm)
    this.parts['rightForearm'] = rightForearm
    
    // Right hand (sphere)
    const rightHandGeometry = new THREE.SphereGeometry(0.04, 8, 8)
    const rightHand = new THREE.Mesh(rightHandGeometry, this.material)
    rightHand.position.y = -0.24
    rightHand.castShadow = true
    rightElbow.add(rightHand)
    this.parts['rightHand'] = rightHand
    
    // === LEFT LEG ===
    // Left hip joint
    const leftHip = new THREE.Group()
    leftHip.position.set(-0.1, -0.1, 0)
    pelvis.add(leftHip)
    this.bones['leftHip'] = leftHip
    
    // Left thigh
    const leftThigh = this.createLimb(0.4, 0.06)
    leftThigh.position.y = -0.2
    leftHip.add(leftThigh)
    this.parts['leftThigh'] = leftThigh
    
    // Left knee joint
    const leftKnee = new THREE.Group()
    leftKnee.position.y = -0.4
    leftHip.add(leftKnee)
    this.bones['leftKnee'] = leftKnee
    
    // Left shin
    const leftShin = this.createLimb(0.38, 0.05)
    leftShin.position.y = -0.19
    leftKnee.add(leftShin)
    this.parts['leftShin'] = leftShin
    
    // Left foot
    const leftFootGeometry = new THREE.BoxGeometry(0.08, 0.05, 0.15)
    const leftFoot = new THREE.Mesh(leftFootGeometry, this.material)
    leftFoot.position.set(0, -0.4, 0.04)
    leftFoot.castShadow = true
    leftKnee.add(leftFoot)
    this.parts['leftFoot'] = leftFoot
    
    // === RIGHT LEG ===
    // Right hip joint
    const rightHip = new THREE.Group()
    rightHip.position.set(0.1, -0.1, 0)
    pelvis.add(rightHip)
    this.bones['rightHip'] = rightHip
    
    // Right thigh
    const rightThigh = this.createLimb(0.4, 0.06)
    rightThigh.position.y = -0.2
    rightHip.add(rightThigh)
    this.parts['rightThigh'] = rightThigh
    
    // Right knee joint
    const rightKnee = new THREE.Group()
    rightKnee.position.y = -0.4
    rightHip.add(rightKnee)
    this.bones['rightKnee'] = rightKnee
    
    // Right shin
    const rightShin = this.createLimb(0.38, 0.05)
    rightShin.position.y = -0.19
    rightKnee.add(rightShin)
    this.parts['rightShin'] = rightShin
    
    // Right foot
    const rightFootGeometry = new THREE.BoxGeometry(0.08, 0.05, 0.15)
    const rightFoot = new THREE.Mesh(rightFootGeometry, this.material)
    rightFoot.position.set(0, -0.4, 0.04)
    rightFoot.castShadow = true
    rightKnee.add(rightFoot)
    this.parts['rightFoot'] = rightFoot
  }
  
  /**
   * Set bone rotations from BoneAngles object
   */
  public setPose(angles: BoneAngles): void {
    this.setBoneRotation('leftShoulder', angles.leftShoulder)
    this.setBoneRotation('rightShoulder', angles.rightShoulder)
    this.setBoneRotation('leftElbow', angles.leftElbow)
    this.setBoneRotation('rightElbow', angles.rightElbow)
    this.setBoneRotation('spine', angles.spine)
    this.setBoneRotation('chest', angles.chest)
    this.setBoneRotation('neck', angles.neck)
    this.setBoneRotation('leftHip', angles.leftHip)
    this.setBoneRotation('rightHip', angles.rightHip)
    this.setBoneRotation('leftKnee', angles.leftKnee)
    this.setBoneRotation('rightKnee', angles.rightKnee)
  }
  
  /**
   * Set rotation of a specific bone
   */
  public setBoneRotation(boneName: string, rotation: { x: number; y: number; z: number }): void {
    const bone = this.bones[boneName]
    if (bone) {
      bone.rotation.set(rotation.x, rotation.y, rotation.z)
    }
  }
  
  /**
   * Get a bone by name
   */
  public getBone(boneName: string): THREE.Object3D | undefined {
    return this.bones[boneName]
  }
  
  /**
   * Interpolate between two poses
   */
  public interpolatePose(from: BoneAngles, to: BoneAngles, t: number): BoneAngles {
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t
    
    const interpolateRotation = (
      fromRot: { x: number; y: number; z: number },
      toRot: { x: number; y: number; z: number }
    ) => ({
      x: lerp(fromRot.x, toRot.x, t),
      y: lerp(fromRot.y, toRot.y, t),
      z: lerp(fromRot.z, toRot.z, t),
    })
    
    return {
      leftShoulder: interpolateRotation(from.leftShoulder, to.leftShoulder),
      rightShoulder: interpolateRotation(from.rightShoulder, to.rightShoulder),
      leftElbow: interpolateRotation(from.leftElbow, to.leftElbow),
      rightElbow: interpolateRotation(from.rightElbow, to.rightElbow),
      spine: interpolateRotation(from.spine, to.spine),
      chest: interpolateRotation(from.chest, to.chest),
      neck: interpolateRotation(from.neck, to.neck),
      leftHip: interpolateRotation(from.leftHip, to.leftHip),
      rightHip: interpolateRotation(from.rightHip, to.rightHip),
      leftKnee: interpolateRotation(from.leftKnee, to.leftKnee),
      rightKnee: interpolateRotation(from.rightKnee, to.rightKnee),
    }
  }
  
  /**
   * Set position of the entire model
   */
  public setPosition(x: number, y: number, z: number): void {
    this.root.position.set(x, y, z)
  }
  
  /**
   * Set rotation of the entire model
   */
  public setRotation(y: number): void {
    this.root.rotation.y = y
  }
  
  /**
   * Dispose of all resources
   */
  public dispose(): void {
    this.material.dispose()
    
    Object.values(this.parts).forEach(mesh => {
      mesh.geometry.dispose()
    })
  }
}
