// Equipment token normalization

// Equipment variations to normalized form
export const EQUIPMENT_TOKENS: Record<string, string> = {
  'dumbbell': 'db',
  'dumbbells': 'db',
  'db': 'db',
  'dbs': 'db',
  
  'barbell': 'bb',
  'bb': 'bb',
  'bar': 'bb',
  
  'cable': 'cable',
  'cables': 'cable',
  
  'machine': 'machine',
  'mach': 'machine',
  
  'kettlebell': 'kb',
  'kb': 'kb',
  
  'ez bar': 'ez',
  'ez-bar': 'ez',
  'ezbar': 'ez',
  'ez': 'ez',
  
  'smith': 'smith',
  'smith machine': 'smith',
  
  'band': 'band',
  'bands': 'band',
  'resistance band': 'band',
  
  'two hands': '2h',
  'two hand': '2h',
  '2 hand': '2h',
  '2 hands': '2h',
  'both hands': '2h',
  
  'one hand': '1h',
  'one arm': '1h',
  'single arm': '1h',
  'single hand': '1h',
  '1 hand': '1h',
  '1 arm': '1h',
}

// Check if exercise uses dumbbells
export function isDumbbellExercise(canonicalName: string): boolean {
  return canonicalName.includes(' db') || canonicalName.endsWith(' db')
}

// Check if exercise is bodyweight
export function isBodyweightExercise(name: string): boolean {
  const bodyweightExercises = [
    'pullup', 'pull up', 'chin up', 'chinup',
    'pushup', 'push up',
    'dip', 'dips',
    'plank',
    'leg raise', 'hanging leg raise',
    'crunch', 'sit up', 'situp',
    'burpee',
    'mountain climber',
    'jumping jack',
    'lunge', // often bodyweight
  ]
  
  const nameLower = name.toLowerCase()
  return bodyweightExercises.some(ex => nameLower.includes(ex))
}
