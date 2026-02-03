// Animation player with rep-accurate playback

import type { Session, Entry } from '@/types'
import type { BoneAngles } from './HumanoidModel'
import { HumanoidModel, getDefaultPose } from './HumanoidModel'
import { ThreeScene } from './ThreeScene'
import { WeightModels, getWeightType } from './WeightModels'
import { 
  EXERCISE_ANIMATIONS, 
  getExerciseAnimationType,
  type ExerciseAnimation,
  type ExerciseType 
} from './ExerciseAnimations'
import * as THREE from 'three'

export type PlaybackMode = 'all-sessions' | 'single-exercise'

export interface PlaybackState {
  isPlaying: boolean
  speed: number // 0.5 to 4.0
  mode: PlaybackMode
  currentSessionIndex: number
  currentEntryIndex: number
  currentSetIndex: number
  currentRep: number
  totalReps: number
  progress: number // 0 to 1
}

export interface AnimationQueueItem {
  session: Session
  entry: Entry
  setIndex: number
  reps: number
}

export class AnimationPlayer {
  private scene: ThreeScene
  private humanoid: HumanoidModel
  private weights: WeightModels
  
  private queue: AnimationQueueItem[] = []
  private queueIndex = 0
  
  private state: PlaybackState = {
    isPlaying: false,
    speed: 2.0,
    mode: 'all-sessions',
    currentSessionIndex: 0,
    currentEntryIndex: 0,
    currentSetIndex: 0,
    currentRep: 0,
    totalReps: 0,
    progress: 0,
  }
  
  // Animation state
  private currentAnimation: ExerciseAnimation | null = null
  private animationTime = 0
  private currentKeyframeIndex = 0
  private repCount = 0
  private targetReps = 0
  private isTransitioning = false
  private transitionTime = 0
  private transitionDuration = 0.5
  private transitionFrom: BoneAngles | null = null
  private transitionTo: BoneAngles | null = null
  
  // Callbacks
  private onStateChange: ((state: PlaybackState) => void) | null = null
  private onComplete: (() => void) | null = null
  
  constructor(container: HTMLElement, width: number, height: number) {
    // Initialize Three.js scene
    this.scene = new ThreeScene({
      container,
      width,
      height,
    })
    
    // Create humanoid
    this.humanoid = new HumanoidModel()
    this.scene.add(this.humanoid.root)
    
    // Create weight models
    this.weights = new WeightModels(this.scene.scene)
    
    // Start render loop
    this.scene.startRenderLoop((delta) => this.update(delta))
  }
  
  /**
   * Build queue from sessions
   */
  public loadSessions(sessions: Session[], mode: PlaybackMode, exerciseFilter?: string): void {
    this.queue = []
    this.queueIndex = 0
    
    for (const session of sessions) {
      for (const entry of session.entries) {
        // Skip if filtering by exercise and doesn't match
        if (exerciseFilter && entry.canonicalName !== exerciseFilter) {
          continue
        }
        
        // Add each set as a queue item
        for (let setIndex = 0; setIndex < entry.sets.length; setIndex++) {
          const reps = entry.sets[setIndex]
          this.queue.push({
            session,
            entry,
            setIndex,
            reps,
          })
        }
      }
    }
    
    // Calculate total reps
    this.state.totalReps = this.queue.reduce((sum, item) => sum + item.reps, 0)
    this.state.mode = mode
    this.state.progress = 0
    
    // Set up first item
    if (this.queue.length > 0) {
      this.setupQueueItem(0)
    }
    
    this.notifyStateChange()
  }
  
  /**
   * Set up animation for a queue item
   */
  private setupQueueItem(index: number): void {
    if (index >= this.queue.length) {
      this.onComplete?.()
      this.state.isPlaying = false
      this.notifyStateChange()
      return
    }
    
    const item = this.queue[index]
    this.queueIndex = index
    
    // Get animation type for this exercise
    const animType = getExerciseAnimationType(item.entry.canonicalName)
    this.currentAnimation = EXERCISE_ANIMATIONS[animType]
    
    // Set up weights
    const weightType = getWeightType(item.entry.canonicalName)
    const weightLbs = item.entry.load?.value ?? 0
    this.weights.setWeight({
      type: weightType,
      weightLbs,
    })
    
    // Reset animation state
    this.animationTime = 0
    this.currentKeyframeIndex = 0
    this.repCount = 0
    this.targetReps = item.reps
    
    // Transition to start pose
    this.startTransition(this.currentAnimation.startPose)
    
    // Update state
    this.state.currentSessionIndex = this.findSessionIndex(item.session)
    this.state.currentEntryIndex = this.findEntryIndex(item.session, item.entry)
    this.state.currentSetIndex = item.setIndex
    this.state.currentRep = 0
    
    this.notifyStateChange()
  }
  
  private findSessionIndex(session: Session): number {
    // This would need access to the full sessions list
    return 0
  }
  
  private findEntryIndex(session: Session, entry: Entry): number {
    return session.entries.findIndex(e => e.id === entry.id)
  }
  
  /**
   * Start transition to a new pose
   */
  private startTransition(toPose: BoneAngles): void {
    this.isTransitioning = true
    this.transitionTime = 0
    this.transitionFrom = this.getCurrentPose()
    this.transitionTo = toPose
  }
  
  /**
   * Get current pose from humanoid
   */
  private getCurrentPose(): BoneAngles {
    // For simplicity, return default pose
    // In a real implementation, we'd read the current bone rotations
    return getDefaultPose()
  }
  
  /**
   * Update animation (called every frame)
   */
  private update(delta: number): void {
    if (!this.state.isPlaying) return
    
    const scaledDelta = delta * this.state.speed
    
    // Handle transition
    if (this.isTransitioning) {
      this.transitionTime += scaledDelta
      const t = Math.min(1, this.transitionTime / this.transitionDuration)
      
      if (this.transitionFrom && this.transitionTo) {
        const interpolated = this.humanoid.interpolatePose(
          this.transitionFrom,
          this.transitionTo,
          this.easeInOutQuad(t)
        )
        this.humanoid.setPose(interpolated)
      }
      
      if (t >= 1) {
        this.isTransitioning = false
        if (this.transitionTo) {
          this.humanoid.setPose(this.transitionTo)
        }
      }
      
      return
    }
    
    // Handle rep animation
    if (this.currentAnimation && this.currentAnimation.keyframes.length > 0) {
      this.animationTime += scaledDelta
      
      const keyframe = this.currentAnimation.keyframes[this.currentKeyframeIndex]
      
      if (this.animationTime >= keyframe.duration) {
        // Move to next keyframe
        this.animationTime = 0
        this.currentKeyframeIndex++
        
        // Check if we completed a rep
        if (this.currentKeyframeIndex >= this.currentAnimation.keyframes.length) {
          this.currentKeyframeIndex = 0
          this.repCount++
          this.state.currentRep = this.repCount
          
          // Check if we completed all reps for this set
          if (this.repCount >= this.targetReps) {
            // Move to next queue item
            this.queueIndex++
            
            // Update progress
            const completedReps = this.queue
              .slice(0, this.queueIndex)
              .reduce((sum, item) => sum + item.reps, 0)
            this.state.progress = completedReps / this.state.totalReps
            
            // Small pause between sets/exercises
            setTimeout(() => {
              this.setupQueueItem(this.queueIndex)
            }, 200 / this.state.speed)
            
            return
          }
          
          this.notifyStateChange()
        }
        
        // Set the pose for the current keyframe
        if (this.currentKeyframeIndex < this.currentAnimation.keyframes.length) {
          const pose = this.currentAnimation.keyframes[this.currentKeyframeIndex].pose
          this.humanoid.setPose(pose)
        }
      } else {
        // Interpolate between keyframes
        const prevPose = this.currentKeyframeIndex === 0
          ? this.currentAnimation.startPose
          : this.currentAnimation.keyframes[this.currentKeyframeIndex - 1].pose
        const nextPose = keyframe.pose
        
        const t = this.animationTime / keyframe.duration
        const interpolated = this.humanoid.interpolatePose(prevPose, nextPose, this.easeInOutQuad(t))
        this.humanoid.setPose(interpolated)
      }
    }
    
    // Update weight positions (follow hands)
    this.updateWeightPositions()
  }
  
  /**
   * Update weight model positions to follow hands
   */
  private updateWeightPositions(): void {
    const leftHand = this.humanoid.getBone('leftElbow')
    const rightHand = this.humanoid.getBone('rightElbow')
    
    if (leftHand && rightHand) {
      const leftPos = new THREE.Vector3()
      const rightPos = new THREE.Vector3()
      
      leftHand.getWorldPosition(leftPos)
      rightHand.getWorldPosition(rightPos)
      
      // Offset down to hand position
      leftPos.y -= 0.24
      rightPos.y -= 0.24
      
      this.weights.updatePositions(leftPos, rightPos)
    }
  }
  
  /**
   * Easing function
   */
  private easeInOutQuad(t: number): number {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
  }
  
  /**
   * Play/resume animation
   */
  public play(): void {
    this.state.isPlaying = true
    this.notifyStateChange()
  }
  
  /**
   * Pause animation
   */
  public pause(): void {
    this.state.isPlaying = false
    this.notifyStateChange()
  }
  
  /**
   * Toggle play/pause
   */
  public toggle(): void {
    if (this.state.isPlaying) {
      this.pause()
    } else {
      this.play()
    }
  }
  
  /**
   * Set playback speed
   */
  public setSpeed(speed: number): void {
    this.state.speed = Math.max(0.5, Math.min(4, speed))
    this.notifyStateChange()
  }
  
  /**
   * Skip to next exercise
   */
  public skipToNext(): void {
    // Find next entry
    const currentItem = this.queue[this.queueIndex]
    if (!currentItem) return
    
    let nextIndex = this.queueIndex + 1
    while (nextIndex < this.queue.length) {
      if (this.queue[nextIndex].entry.id !== currentItem.entry.id) {
        break
      }
      nextIndex++
    }
    
    this.setupQueueItem(nextIndex)
  }
  
  /**
   * Skip to previous exercise
   */
  public skipToPrev(): void {
    // Find previous entry
    const currentItem = this.queue[this.queueIndex]
    if (!currentItem) return
    
    let prevIndex = this.queueIndex - 1
    while (prevIndex >= 0) {
      if (this.queue[prevIndex].entry.id !== currentItem.entry.id) {
        // Found different entry, now find its first set
        while (prevIndex > 0 && this.queue[prevIndex - 1].entry.id === this.queue[prevIndex].entry.id) {
          prevIndex--
        }
        break
      }
      prevIndex--
    }
    
    this.setupQueueItem(Math.max(0, prevIndex))
  }
  
  /**
   * Reset to beginning
   */
  public reset(): void {
    this.queueIndex = 0
    this.state.progress = 0
    this.state.isPlaying = false
    
    if (this.queue.length > 0) {
      this.setupQueueItem(0)
    }
  }
  
  /**
   * Get current state
   */
  public getState(): PlaybackState {
    return { ...this.state }
  }
  
  /**
   * Get current queue item info
   */
  public getCurrentItem(): AnimationQueueItem | null {
    return this.queue[this.queueIndex] ?? null
  }
  
  /**
   * Set state change callback
   */
  public setOnStateChange(callback: (state: PlaybackState) => void): void {
    this.onStateChange = callback
  }
  
  /**
   * Set completion callback
   */
  public setOnComplete(callback: () => void): void {
    this.onComplete = callback
  }
  
  private notifyStateChange(): void {
    this.onStateChange?.(this.getState())
  }
  
  /**
   * Handle resize
   */
  public resize(width: number, height: number): void {
    this.scene.resize(width, height)
  }
  
  /**
   * Dispose of all resources
   */
  public dispose(): void {
    this.scene.dispose()
    this.humanoid.dispose()
    this.weights.dispose()
  }
}
