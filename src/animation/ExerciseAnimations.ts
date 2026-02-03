// Exercise animation definitions
// Each animation is a sequence of keyframe poses

import type { BoneAngles } from './HumanoidModel'
import { getDefaultPose } from './HumanoidModel'

export type ExerciseType = 
  | 'bench_press'
  | 'overhead_press'
  | 'row'
  | 'curl'
  | 'pulldown'
  | 'squat'
  | 'deadlift'
  | 'leg_extension'
  | 'leg_curl'
  | 'lateral_raise'
  | 'tricep_pushdown'
  | 'treadmill'
  | 'idle'

export interface KeyframePose {
  pose: BoneAngles
  duration: number // Duration to reach this pose from previous (in seconds)
}

export interface ExerciseAnimation {
  name: string
  type: ExerciseType
  startPose: BoneAngles
  keyframes: KeyframePose[]
  loop?: boolean
}

// Helper to convert degrees to radians
const deg = (d: number) => d * Math.PI / 180

// ============ ANIMATION DEFINITIONS ============

// Idle standing pose
const idlePose: BoneAngles = {
  ...getDefaultPose(),
  leftShoulder: { x: deg(10), y: 0, z: deg(-5) },
  rightShoulder: { x: deg(10), y: 0, z: deg(5) },
  leftElbow: { x: deg(-15), y: 0, z: 0 },
  rightElbow: { x: deg(-15), y: 0, z: 0 },
}

// BENCH PRESS - Lying down, pushing up
const benchPressStart: BoneAngles = {
  ...getDefaultPose(),
  spine: { x: deg(-90), y: 0, z: 0 }, // Lying on back
  leftShoulder: { x: deg(-90), y: 0, z: deg(-45) },
  rightShoulder: { x: deg(-90), y: 0, z: deg(45) },
  leftElbow: { x: deg(-90), y: 0, z: 0 },
  rightElbow: { x: deg(-90), y: 0, z: 0 },
  leftHip: { x: deg(90), y: 0, z: 0 },
  rightHip: { x: deg(90), y: 0, z: 0 },
  leftKnee: { x: deg(-90), y: 0, z: 0 },
  rightKnee: { x: deg(-90), y: 0, z: 0 },
}

const benchPressUp: BoneAngles = {
  ...benchPressStart,
  leftElbow: { x: deg(-10), y: 0, z: 0 },
  rightElbow: { x: deg(-10), y: 0, z: 0 },
}

// OVERHEAD PRESS - Standing, pushing overhead
const ohpStart: BoneAngles = {
  ...idlePose,
  leftShoulder: { x: deg(-90), y: 0, z: deg(-20) },
  rightShoulder: { x: deg(-90), y: 0, z: deg(20) },
  leftElbow: { x: deg(-90), y: 0, z: 0 },
  rightElbow: { x: deg(-90), y: 0, z: 0 },
}

const ohpUp: BoneAngles = {
  ...idlePose,
  leftShoulder: { x: deg(-170), y: 0, z: deg(-10) },
  rightShoulder: { x: deg(-170), y: 0, z: deg(10) },
  leftElbow: { x: deg(-5), y: 0, z: 0 },
  rightElbow: { x: deg(-5), y: 0, z: 0 },
}

// ROW - Bent over, pulling to torso
const rowStart: BoneAngles = {
  ...getDefaultPose(),
  spine: { x: deg(45), y: 0, z: 0 }, // Bent over
  chest: { x: deg(15), y: 0, z: 0 },
  leftShoulder: { x: deg(30), y: 0, z: deg(-10) },
  rightShoulder: { x: deg(30), y: 0, z: deg(10) },
  leftElbow: { x: deg(-10), y: 0, z: 0 },
  rightElbow: { x: deg(-10), y: 0, z: 0 },
  leftHip: { x: deg(-15), y: 0, z: 0 },
  rightHip: { x: deg(-15), y: 0, z: 0 },
  leftKnee: { x: deg(20), y: 0, z: 0 },
  rightKnee: { x: deg(20), y: 0, z: 0 },
}

const rowUp: BoneAngles = {
  ...rowStart,
  leftShoulder: { x: deg(-30), y: 0, z: deg(-20) },
  rightShoulder: { x: deg(-30), y: 0, z: deg(20) },
  leftElbow: { x: deg(-120), y: 0, z: 0 },
  rightElbow: { x: deg(-120), y: 0, z: 0 },
}

// CURL - Standing, curling dumbbells
const curlStart: BoneAngles = {
  ...idlePose,
  leftShoulder: { x: deg(5), y: 0, z: deg(-5) },
  rightShoulder: { x: deg(5), y: 0, z: deg(5) },
  leftElbow: { x: deg(-5), y: 0, z: 0 },
  rightElbow: { x: deg(-5), y: 0, z: 0 },
}

const curlUp: BoneAngles = {
  ...idlePose,
  leftShoulder: { x: deg(5), y: 0, z: deg(-5) },
  rightShoulder: { x: deg(5), y: 0, z: deg(5) },
  leftElbow: { x: deg(-140), y: 0, z: 0 },
  rightElbow: { x: deg(-140), y: 0, z: 0 },
}

// LAT PULLDOWN - Seated, pulling down
const pulldownStart: BoneAngles = {
  ...getDefaultPose(),
  leftShoulder: { x: deg(-170), y: 0, z: deg(-30) },
  rightShoulder: { x: deg(-170), y: 0, z: deg(30) },
  leftElbow: { x: deg(-10), y: 0, z: 0 },
  rightElbow: { x: deg(-10), y: 0, z: 0 },
  leftHip: { x: deg(-90), y: 0, z: 0 },
  rightHip: { x: deg(-90), y: 0, z: 0 },
  leftKnee: { x: deg(90), y: 0, z: 0 },
  rightKnee: { x: deg(90), y: 0, z: 0 },
}

const pulldownDown: BoneAngles = {
  ...pulldownStart,
  leftShoulder: { x: deg(-90), y: 0, z: deg(-45) },
  rightShoulder: { x: deg(-90), y: 0, z: deg(45) },
  leftElbow: { x: deg(-110), y: 0, z: 0 },
  rightElbow: { x: deg(-110), y: 0, z: 0 },
}

// SQUAT - Standing to squat
const squatStart: BoneAngles = {
  ...idlePose,
  leftShoulder: { x: deg(-60), y: 0, z: deg(-15) },
  rightShoulder: { x: deg(-60), y: 0, z: deg(15) },
  leftElbow: { x: deg(-90), y: 0, z: 0 },
  rightElbow: { x: deg(-90), y: 0, z: 0 },
}

const squatDown: BoneAngles = {
  ...squatStart,
  spine: { x: deg(20), y: 0, z: 0 },
  leftHip: { x: deg(-100), y: 0, z: 0 },
  rightHip: { x: deg(-100), y: 0, z: 0 },
  leftKnee: { x: deg(110), y: 0, z: 0 },
  rightKnee: { x: deg(110), y: 0, z: 0 },
}

// DEADLIFT - Hip hinge
const deadliftStart: BoneAngles = {
  ...getDefaultPose(),
  spine: { x: deg(60), y: 0, z: 0 },
  chest: { x: deg(20), y: 0, z: 0 },
  leftShoulder: { x: deg(30), y: 0, z: deg(-5) },
  rightShoulder: { x: deg(30), y: 0, z: deg(5) },
  leftElbow: { x: deg(-5), y: 0, z: 0 },
  rightElbow: { x: deg(-5), y: 0, z: 0 },
  leftHip: { x: deg(-30), y: 0, z: 0 },
  rightHip: { x: deg(-30), y: 0, z: 0 },
  leftKnee: { x: deg(30), y: 0, z: 0 },
  rightKnee: { x: deg(30), y: 0, z: 0 },
}

const deadliftUp: BoneAngles = {
  ...idlePose,
  leftShoulder: { x: deg(10), y: 0, z: deg(-5) },
  rightShoulder: { x: deg(10), y: 0, z: deg(5) },
}

// LEG EXTENSION - Seated, extending legs
const legExtStart: BoneAngles = {
  ...getDefaultPose(),
  leftHip: { x: deg(-90), y: 0, z: 0 },
  rightHip: { x: deg(-90), y: 0, z: 0 },
  leftKnee: { x: deg(90), y: 0, z: 0 },
  rightKnee: { x: deg(90), y: 0, z: 0 },
}

const legExtUp: BoneAngles = {
  ...legExtStart,
  leftKnee: { x: deg(5), y: 0, z: 0 },
  rightKnee: { x: deg(5), y: 0, z: 0 },
}

// LEG CURL - Lying, curling legs
const legCurlStart: BoneAngles = {
  ...getDefaultPose(),
  spine: { x: deg(-90), y: 0, z: 0 },
  leftHip: { x: deg(0), y: 0, z: 0 },
  rightHip: { x: deg(0), y: 0, z: 0 },
  leftKnee: { x: deg(0), y: 0, z: 0 },
  rightKnee: { x: deg(0), y: 0, z: 0 },
}

const legCurlUp: BoneAngles = {
  ...legCurlStart,
  leftKnee: { x: deg(-120), y: 0, z: 0 },
  rightKnee: { x: deg(-120), y: 0, z: 0 },
}

// LATERAL RAISE - Standing, raising arms to sides
const latRaiseStart: BoneAngles = {
  ...idlePose,
  leftShoulder: { x: deg(5), y: 0, z: deg(-5) },
  rightShoulder: { x: deg(5), y: 0, z: deg(5) },
}

const latRaiseUp: BoneAngles = {
  ...idlePose,
  leftShoulder: { x: deg(5), y: 0, z: deg(-90) },
  rightShoulder: { x: deg(5), y: 0, z: deg(90) },
  leftElbow: { x: deg(-10), y: 0, z: 0 },
  rightElbow: { x: deg(-10), y: 0, z: 0 },
}

// TRICEP PUSHDOWN - Standing at cable
const tricepStart: BoneAngles = {
  ...idlePose,
  leftShoulder: { x: deg(0), y: 0, z: deg(-10) },
  rightShoulder: { x: deg(0), y: 0, z: deg(10) },
  leftElbow: { x: deg(-100), y: 0, z: 0 },
  rightElbow: { x: deg(-100), y: 0, z: 0 },
}

const tricepDown: BoneAngles = {
  ...idlePose,
  leftShoulder: { x: deg(0), y: 0, z: deg(-10) },
  rightShoulder: { x: deg(0), y: 0, z: deg(10) },
  leftElbow: { x: deg(-5), y: 0, z: 0 },
  rightElbow: { x: deg(-5), y: 0, z: 0 },
}

// TREADMILL - Walking cycle
const walkPose1: BoneAngles = {
  ...idlePose,
  leftHip: { x: deg(-30), y: 0, z: 0 },
  rightHip: { x: deg(20), y: 0, z: 0 },
  leftKnee: { x: deg(5), y: 0, z: 0 },
  rightKnee: { x: deg(40), y: 0, z: 0 },
  leftShoulder: { x: deg(20), y: 0, z: deg(-5) },
  rightShoulder: { x: deg(-20), y: 0, z: deg(5) },
}

const walkPose2: BoneAngles = {
  ...idlePose,
  leftHip: { x: deg(20), y: 0, z: 0 },
  rightHip: { x: deg(-30), y: 0, z: 0 },
  leftKnee: { x: deg(40), y: 0, z: 0 },
  rightKnee: { x: deg(5), y: 0, z: 0 },
  leftShoulder: { x: deg(-20), y: 0, z: deg(-5) },
  rightShoulder: { x: deg(20), y: 0, z: deg(5) },
}

// ============ ANIMATION SEQUENCES ============

export const EXERCISE_ANIMATIONS: Record<ExerciseType, ExerciseAnimation> = {
  bench_press: {
    name: 'Bench Press',
    type: 'bench_press',
    startPose: benchPressStart,
    keyframes: [
      { pose: benchPressUp, duration: 0.4 },
      { pose: benchPressStart, duration: 0.5 },
    ],
  },
  overhead_press: {
    name: 'Overhead Press',
    type: 'overhead_press',
    startPose: ohpStart,
    keyframes: [
      { pose: ohpUp, duration: 0.4 },
      { pose: ohpStart, duration: 0.5 },
    ],
  },
  row: {
    name: 'Row',
    type: 'row',
    startPose: rowStart,
    keyframes: [
      { pose: rowUp, duration: 0.4 },
      { pose: rowStart, duration: 0.5 },
    ],
  },
  curl: {
    name: 'Bicep Curl',
    type: 'curl',
    startPose: curlStart,
    keyframes: [
      { pose: curlUp, duration: 0.5 },
      { pose: curlStart, duration: 0.6 },
    ],
  },
  pulldown: {
    name: 'Lat Pulldown',
    type: 'pulldown',
    startPose: pulldownStart,
    keyframes: [
      { pose: pulldownDown, duration: 0.4 },
      { pose: pulldownStart, duration: 0.5 },
    ],
  },
  squat: {
    name: 'Squat',
    type: 'squat',
    startPose: squatStart,
    keyframes: [
      { pose: squatDown, duration: 0.6 },
      { pose: squatStart, duration: 0.5 },
    ],
  },
  deadlift: {
    name: 'Deadlift',
    type: 'deadlift',
    startPose: deadliftStart,
    keyframes: [
      { pose: deadliftUp, duration: 0.5 },
      { pose: deadliftStart, duration: 0.6 },
    ],
  },
  leg_extension: {
    name: 'Leg Extension',
    type: 'leg_extension',
    startPose: legExtStart,
    keyframes: [
      { pose: legExtUp, duration: 0.4 },
      { pose: legExtStart, duration: 0.5 },
    ],
  },
  leg_curl: {
    name: 'Leg Curl',
    type: 'leg_curl',
    startPose: legCurlStart,
    keyframes: [
      { pose: legCurlUp, duration: 0.4 },
      { pose: legCurlStart, duration: 0.5 },
    ],
  },
  lateral_raise: {
    name: 'Lateral Raise',
    type: 'lateral_raise',
    startPose: latRaiseStart,
    keyframes: [
      { pose: latRaiseUp, duration: 0.5 },
      { pose: latRaiseStart, duration: 0.6 },
    ],
  },
  tricep_pushdown: {
    name: 'Tricep Pushdown',
    type: 'tricep_pushdown',
    startPose: tricepStart,
    keyframes: [
      { pose: tricepDown, duration: 0.3 },
      { pose: tricepStart, duration: 0.4 },
    ],
  },
  treadmill: {
    name: 'Treadmill',
    type: 'treadmill',
    startPose: walkPose1,
    keyframes: [
      { pose: walkPose2, duration: 0.3 },
      { pose: walkPose1, duration: 0.3 },
    ],
    loop: true,
  },
  idle: {
    name: 'Idle',
    type: 'idle',
    startPose: idlePose,
    keyframes: [],
  },
}

/**
 * Map canonical exercise name to animation type
 */
export function getExerciseAnimationType(canonicalName: string): ExerciseType {
  const name = canonicalName.toLowerCase()
  
  // Check for specific exercises
  if (name.includes('bench') || name.includes('chest press')) return 'bench_press'
  if (name.includes('overhead press') || name.includes('shoulder press') || name.includes('ohp') || name.includes('military')) return 'overhead_press'
  if (name.includes('row')) return 'row'
  if (name.includes('curl') && !name.includes('leg')) return 'curl'
  if (name.includes('pulldown') || name.includes('pull down')) return 'pulldown'
  if (name.includes('squat') || name.includes('leg press')) return 'squat'
  if (name.includes('deadlift') || name.includes('rdl')) return 'deadlift'
  if (name.includes('leg extension') || name.includes('quad')) return 'leg_extension'
  if (name.includes('leg curl') || name.includes('hamstring')) return 'leg_curl'
  if (name.includes('lateral raise') || name.includes('side raise')) return 'lateral_raise'
  if (name.includes('tricep') || name.includes('pushdown') || name.includes('skull')) return 'tricep_pushdown'
  if (name.includes('treadmill') || name.includes('run') || name.includes('walk') || name.includes('jog')) return 'treadmill'
  
  // Default fallback based on modality hints
  if (name.includes('press') || name.includes('push')) return 'bench_press'
  if (name.includes('pull') || name.includes('row')) return 'row'
  
  return 'idle'
}
