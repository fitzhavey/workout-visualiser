// Weight equipment models (barbell, dumbbell, etc.)

import * as THREE from 'three'

export type WeightType = 'barbell' | 'dumbbell' | 'cable' | 'none'

export interface WeightModelConfig {
  type: WeightType
  weightLbs: number
  isDumbbell?: boolean // If true, shows two dumbbells
}

// Material for metal parts
const metalMaterial = new THREE.MeshStandardMaterial({
  color: 0x888888,
  roughness: 0.3,
  metalness: 0.8,
})

// Material for weight plates
const plateMaterial = new THREE.MeshStandardMaterial({
  color: 0x333333,
  roughness: 0.6,
  metalness: 0.3,
})

// Material for grip/rubber
const gripMaterial = new THREE.MeshStandardMaterial({
  color: 0x222222,
  roughness: 0.9,
  metalness: 0.0,
})

/**
 * Create a barbell model
 */
export function createBarbell(weightLbs: number): THREE.Group {
  const group = new THREE.Group()
  
  // Calculate plate size based on weight
  // Base bar is 45 lbs, so plates = (weight - 45) / 2 per side
  const plateWeightPerSide = Math.max(0, (weightLbs - 45) / 2)
  const plateScale = 0.5 + (plateWeightPerSide / 100) * 0.5 // Scale between 0.5 and 1.0
  
  // Bar (center)
  const barGeometry = new THREE.CylinderGeometry(0.015, 0.015, 1.8, 16)
  const bar = new THREE.Mesh(barGeometry, metalMaterial)
  bar.rotation.z = Math.PI / 2
  bar.castShadow = true
  group.add(bar)
  
  // Grip sections
  const gripGeometry = new THREE.CylinderGeometry(0.018, 0.018, 0.4, 16)
  const leftGrip = new THREE.Mesh(gripGeometry, gripMaterial)
  leftGrip.rotation.z = Math.PI / 2
  leftGrip.position.x = -0.35
  leftGrip.castShadow = true
  group.add(leftGrip)
  
  const rightGrip = new THREE.Mesh(gripGeometry, gripMaterial)
  rightGrip.rotation.z = Math.PI / 2
  rightGrip.position.x = 0.35
  rightGrip.castShadow = true
  group.add(rightGrip)
  
  // Plates (scaled based on weight)
  if (plateWeightPerSide > 0) {
    const plateGeometry = new THREE.CylinderGeometry(
      0.15 * plateScale,
      0.15 * plateScale,
      0.05,
      32
    )
    
    // Left plates
    const leftPlate = new THREE.Mesh(plateGeometry, plateMaterial)
    leftPlate.rotation.z = Math.PI / 2
    leftPlate.position.x = -0.7
    leftPlate.castShadow = true
    group.add(leftPlate)
    
    // Right plates
    const rightPlate = new THREE.Mesh(plateGeometry, plateMaterial)
    rightPlate.rotation.z = Math.PI / 2
    rightPlate.position.x = 0.7
    rightPlate.castShadow = true
    group.add(rightPlate)
    
    // Add more plates for heavier weights
    if (plateWeightPerSide > 45) {
      const plate2Geometry = new THREE.CylinderGeometry(
        0.12 * plateScale,
        0.12 * plateScale,
        0.04,
        32
      )
      
      const leftPlate2 = new THREE.Mesh(plate2Geometry, plateMaterial)
      leftPlate2.rotation.z = Math.PI / 2
      leftPlate2.position.x = -0.76
      leftPlate2.castShadow = true
      group.add(leftPlate2)
      
      const rightPlate2 = new THREE.Mesh(plate2Geometry, plateMaterial)
      rightPlate2.rotation.z = Math.PI / 2
      rightPlate2.position.x = 0.76
      rightPlate2.castShadow = true
      group.add(rightPlate2)
    }
  }
  
  // Collars
  const collarGeometry = new THREE.CylinderGeometry(0.025, 0.025, 0.03, 16)
  const leftCollar = new THREE.Mesh(collarGeometry, metalMaterial)
  leftCollar.rotation.z = Math.PI / 2
  leftCollar.position.x = -0.6
  leftCollar.castShadow = true
  group.add(leftCollar)
  
  const rightCollar = new THREE.Mesh(collarGeometry, metalMaterial)
  rightCollar.rotation.z = Math.PI / 2
  rightCollar.position.x = 0.6
  rightCollar.castShadow = true
  group.add(rightCollar)
  
  return group
}

/**
 * Create a dumbbell model
 */
export function createDumbbell(weightLbs: number): THREE.Group {
  const group = new THREE.Group()
  
  // Scale based on weight
  const scale = 0.6 + (weightLbs / 100) * 0.4 // Scale between 0.6 and 1.0
  
  // Handle
  const handleGeometry = new THREE.CylinderGeometry(0.015, 0.015, 0.15, 16)
  const handle = new THREE.Mesh(handleGeometry, gripMaterial)
  handle.rotation.z = Math.PI / 2
  handle.castShadow = true
  group.add(handle)
  
  // Weight heads
  const headGeometry = new THREE.CylinderGeometry(
    0.05 * scale,
    0.05 * scale,
    0.08 * scale,
    16
  )
  
  const leftHead = new THREE.Mesh(headGeometry, plateMaterial)
  leftHead.rotation.z = Math.PI / 2
  leftHead.position.x = -0.1
  leftHead.castShadow = true
  group.add(leftHead)
  
  const rightHead = new THREE.Mesh(headGeometry, plateMaterial)
  rightHead.rotation.z = Math.PI / 2
  rightHead.position.x = 0.1
  rightHead.castShadow = true
  group.add(rightHead)
  
  return group
}

/**
 * Create a cable attachment (handle)
 */
export function createCableHandle(): THREE.Group {
  const group = new THREE.Group()
  
  // Handle bar
  const handleGeometry = new THREE.CylinderGeometry(0.012, 0.012, 0.25, 16)
  const handle = new THREE.Mesh(handleGeometry, gripMaterial)
  handle.rotation.z = Math.PI / 2
  handle.castShadow = true
  group.add(handle)
  
  // Attachment point
  const attachGeometry = new THREE.SphereGeometry(0.02, 16, 16)
  const attach = new THREE.Mesh(attachGeometry, metalMaterial)
  attach.position.y = 0.05
  attach.castShadow = true
  group.add(attach)
  
  return group
}

export class WeightModels {
  private leftWeight: THREE.Group | null = null
  private rightWeight: THREE.Group | null = null
  private currentType: WeightType = 'none'
  private scene: THREE.Scene
  
  constructor(scene: THREE.Scene) {
    this.scene = scene
  }
  
  /**
   * Set the weight type and amount
   */
  public setWeight(config: WeightModelConfig): void {
    // Remove existing weights
    this.clear()
    
    if (config.type === 'none') {
      this.currentType = 'none'
      return
    }
    
    this.currentType = config.type
    
    switch (config.type) {
      case 'barbell':
        this.leftWeight = createBarbell(config.weightLbs)
        this.scene.add(this.leftWeight)
        break
        
      case 'dumbbell':
        // Create two dumbbells for left and right hands
        this.leftWeight = createDumbbell(config.weightLbs)
        this.rightWeight = createDumbbell(config.weightLbs)
        this.scene.add(this.leftWeight)
        this.scene.add(this.rightWeight)
        break
        
      case 'cable':
        this.leftWeight = createCableHandle()
        this.rightWeight = createCableHandle()
        this.scene.add(this.leftWeight)
        this.scene.add(this.rightWeight)
        break
    }
  }
  
  /**
   * Update weight positions to follow hand positions
   */
  public updatePositions(
    leftHandPos: THREE.Vector3,
    rightHandPos: THREE.Vector3,
    leftHandRot?: THREE.Euler,
    rightHandRot?: THREE.Euler
  ): void {
    if (this.leftWeight) {
      this.leftWeight.position.copy(leftHandPos)
      if (leftHandRot) {
        this.leftWeight.rotation.copy(leftHandRot)
      }
    }
    
    if (this.rightWeight) {
      this.rightWeight.position.copy(rightHandPos)
      if (rightHandRot) {
        this.rightWeight.rotation.copy(rightHandRot)
      }
    }
  }
  
  /**
   * Update barbell position (center between hands)
   */
  public updateBarbellPosition(
    leftHandPos: THREE.Vector3,
    rightHandPos: THREE.Vector3
  ): void {
    if (this.leftWeight && this.currentType === 'barbell') {
      // Position at midpoint between hands
      const midpoint = new THREE.Vector3()
        .addVectors(leftHandPos, rightHandPos)
        .multiplyScalar(0.5)
      
      this.leftWeight.position.copy(midpoint)
      
      // Rotate to align with hands
      const direction = new THREE.Vector3()
        .subVectors(rightHandPos, leftHandPos)
        .normalize()
      
      this.leftWeight.lookAt(
        midpoint.x + direction.x,
        midpoint.y + direction.y,
        midpoint.z + direction.z
      )
      this.leftWeight.rotateY(Math.PI / 2)
    }
  }
  
  /**
   * Clear all weights from scene
   */
  public clear(): void {
    if (this.leftWeight) {
      this.scene.remove(this.leftWeight)
      this.disposeGroup(this.leftWeight)
      this.leftWeight = null
    }
    
    if (this.rightWeight) {
      this.scene.remove(this.rightWeight)
      this.disposeGroup(this.rightWeight)
      this.rightWeight = null
    }
    
    this.currentType = 'none'
  }
  
  private disposeGroup(group: THREE.Group): void {
    group.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()
      }
    })
  }
  
  /**
   * Dispose of all resources
   */
  public dispose(): void {
    this.clear()
  }
}

/**
 * Determine weight type from exercise name
 */
export function getWeightType(canonicalName: string): WeightType {
  const name = canonicalName.toLowerCase()
  
  if (name.includes('db') || name.includes('dumbbell')) return 'dumbbell'
  if (name.includes('bb') || name.includes('barbell')) return 'barbell'
  if (name.includes('cable') || name.includes('machine') || name.includes('pulldown') || name.includes('pushdown')) return 'cable'
  
  // Defaults based on exercise type
  if (name.includes('curl') || name.includes('raise') || name.includes('fly')) return 'dumbbell'
  if (name.includes('bench') || name.includes('squat') || name.includes('deadlift')) return 'barbell'
  if (name.includes('row') && !name.includes('machine')) return 'dumbbell'
  
  return 'none'
}
