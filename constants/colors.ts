export const Colors = {
  // Base backgrounds
  bg:       '#1E1E1E',
  bg2:      '#2A2A2A',
  bg3:      '#323232',
  bg4:      '#3A3A3A',

  // Text
  text:     '#F0F0F0',
  text2:    '#A0A0A0',
  text3:    '#666666',

  // Every Day — sky blue
  blue:     '#7ACBFF',
  blueDim:  '#1A3A52',
  blueGrad: ['#1E4060', '#0F2D47'] as const,

  // Fire Zone — hot red
  red:      '#FF5F6C',
  redDim:   '#4A1820',
  redGrad:  ['#3D1520', '#2A0E17'] as const,

  // Ideas — sage green
  green:    '#8EBD85',
  greenDim: '#1E3A1A',
  greenGrad:['#1A3318', '#0F2010'] as const,

  // Notes — warm yellow
  yellow:   '#F8E099',
  yellowDim:'#3A3010',
  yellowGrad:['#2A2A18', '#1A1A0F'] as const,

  // Utility
  border:   '#333333',
  divider:  '#2E2E2E',
} as const;

export type CategoryKey = 'every' | 'fire' | 'ideas' | 'notes';

export const CategoryMeta: Record<CategoryKey, {
  label: string;
  arabic: string;
  color: string;
  dimColor: string;
  gradient: readonly [string, string];
  emoji: string;
}> = {
  every: {
    label: 'Every Day',
    arabic: 'كل يوم',
    color: Colors.blue,
    dimColor: Colors.blueDim,
    gradient: Colors.blueGrad,
    emoji: '🔔',
  },
  fire: {
    label: 'Fire Zone',
    arabic: 'المنطقة الحارة',
    color: Colors.red,
    dimColor: Colors.redDim,
    gradient: Colors.redGrad,
    emoji: '🔥',
  },
  ideas: {
    label: 'Ideas',
    arabic: 'أفكار',
    color: Colors.green,
    dimColor: Colors.greenDim,
    gradient: Colors.greenGrad,
    emoji: '💡',
  },
  notes: {
    label: 'Notes',
    arabic: 'ملاحظات',
    color: Colors.yellow,
    dimColor: Colors.yellowDim,
    gradient: Colors.yellowGrad,
    emoji: '📝',
  },
};
