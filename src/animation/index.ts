// Animation module exports

export { ThreeScene, type SceneConfig } from './ThreeScene'
export { HumanoidModel, getDefaultPose, type BoneAngles } from './HumanoidModel'
export { 
  EXERCISE_ANIMATIONS, 
  getExerciseAnimationType,
  type ExerciseType,
  type ExerciseAnimation,
  type KeyframePose,
} from './ExerciseAnimations'
export { 
  WeightModels, 
  getWeightType,
  createBarbell,
  createDumbbell,
  createCableHandle,
  type WeightType,
  type WeightModelConfig,
} from './WeightModels'
export { 
  AnimationPlayer,
  type PlaybackState,
  type PlaybackMode,
  type AnimationQueueItem,
} from './AnimationPlayer'
