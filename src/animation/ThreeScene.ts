// Three.js scene setup and management

import * as THREE from 'three'

export interface SceneConfig {
  container: HTMLElement
  width: number
  height: number
  backgroundColor?: number
}

export class ThreeScene {
  public scene: THREE.Scene
  public camera: THREE.PerspectiveCamera
  public renderer: THREE.WebGLRenderer
  
  private animationFrameId: number | null = null
  private container: HTMLElement
  
  constructor(config: SceneConfig) {
    this.container = config.container
    
    // Create scene
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(config.backgroundColor ?? 0x1a1a1a)
    
    // Create camera
    this.camera = new THREE.PerspectiveCamera(
      60, // FOV
      config.width / config.height, // Aspect ratio
      0.1, // Near
      1000 // Far
    )
    this.camera.position.set(0, 1.5, 4)
    this.camera.lookAt(0, 1, 0)
    
    // Create renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    })
    this.renderer.setSize(config.width, config.height)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    
    // Append to container
    config.container.appendChild(this.renderer.domElement)
    
    // Add lights
    this.setupLights()
    
    // Add ground plane
    this.addGround()
  }
  
  private setupLights(): void {
    // Ambient light for general illumination
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
    this.scene.add(ambientLight)
    
    // Main directional light (sun)
    const mainLight = new THREE.DirectionalLight(0xffffff, 1)
    mainLight.position.set(5, 10, 5)
    mainLight.castShadow = true
    mainLight.shadow.mapSize.width = 2048
    mainLight.shadow.mapSize.height = 2048
    mainLight.shadow.camera.near = 0.5
    mainLight.shadow.camera.far = 50
    mainLight.shadow.camera.left = -10
    mainLight.shadow.camera.right = 10
    mainLight.shadow.camera.top = 10
    mainLight.shadow.camera.bottom = -10
    this.scene.add(mainLight)
    
    // Fill light from the front
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.3)
    fillLight.position.set(-3, 5, 5)
    this.scene.add(fillLight)
    
    // Back light for rim lighting
    const backLight = new THREE.DirectionalLight(0x4f9eff, 0.2)
    backLight.position.set(0, 5, -5)
    this.scene.add(backLight)
  }
  
  private addGround(): void {
    // Create a simple ground plane
    const groundGeometry = new THREE.PlaneGeometry(20, 20)
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0x2d2d2d,
      roughness: 0.8,
      metalness: 0.2,
    })
    const ground = new THREE.Mesh(groundGeometry, groundMaterial)
    ground.rotation.x = -Math.PI / 2
    ground.position.y = 0
    ground.receiveShadow = true
    this.scene.add(ground)
    
    // Add a subtle grid
    const gridHelper = new THREE.GridHelper(20, 20, 0x444444, 0x333333)
    gridHelper.position.y = 0.01
    this.scene.add(gridHelper)
  }
  
  /**
   * Start the render loop
   */
  public startRenderLoop(onUpdate?: (delta: number) => void): void {
    const clock = new THREE.Clock()
    
    const animate = () => {
      this.animationFrameId = requestAnimationFrame(animate)
      
      const delta = clock.getDelta()
      
      if (onUpdate) {
        onUpdate(delta)
      }
      
      this.renderer.render(this.scene, this.camera)
    }
    
    animate()
  }
  
  /**
   * Stop the render loop
   */
  public stopRenderLoop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }
  }
  
  /**
   * Handle window resize
   */
  public resize(width: number, height: number): void {
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height)
  }
  
  /**
   * Set camera position
   */
  public setCameraPosition(x: number, y: number, z: number): void {
    this.camera.position.set(x, y, z)
  }
  
  /**
   * Set camera look-at target
   */
  public setCameraLookAt(x: number, y: number, z: number): void {
    this.camera.lookAt(x, y, z)
  }
  
  /**
   * Add an object to the scene
   */
  public add(object: THREE.Object3D): void {
    this.scene.add(object)
  }
  
  /**
   * Remove an object from the scene
   */
  public remove(object: THREE.Object3D): void {
    this.scene.remove(object)
  }
  
  /**
   * Clean up and dispose of resources
   */
  public dispose(): void {
    this.stopRenderLoop()
    
    // Dispose of all geometries and materials in the scene
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()
        if (Array.isArray(object.material)) {
          object.material.forEach(m => m.dispose())
        } else {
          object.material.dispose()
        }
      }
    })
    
    this.renderer.dispose()
    
    // Remove canvas from DOM
    if (this.container.contains(this.renderer.domElement)) {
      this.container.removeChild(this.renderer.domElement)
    }
  }
}
