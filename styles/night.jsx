// The style a new Vampi starts with, and what every other style is laid over.
export const style = {
  title: 'Night', about: 'Near black, warm greys and one deep red', dark: true,
  colors: {
    bg: '#0c0b0b', surface: '#131211', raised: '#1c1a19', line: '#2a2726', text: '#eeebe9', muted: '#9b9490',
    accent: '#c61b36', onAccent: '#ffffff', good: '#7fb394', warn: '#d6a65a', bad: '#ee7f76',
  },
  fonts: { body: 'sans', title: 'sans', mono: 'mono' },
  sizes: { xs: 11, sm: 13, md: 14, lg: 16, xl: 20, title: 28, hero: 44 },
  weights: { title: 600, label: 500 },
  radius: { control: 8, card: 12, pill: 999 },
  control: { h: 34, touch: 44, pad: 14 },
  card: { bg: 'surface', border: 'line', pad: 18, shadow: null },
  line: 1,
  shadow: { card: { y: 2, blur: 12, color: '#00000055' }, pop: { y: 18, blur: 48, color: '#000000aa' } },
  chart: ['accent', '#6f9df5', '#7fb394', '#d6a65a', '#b48ce0', '#5fb8c4'],
  motion: 'smooth',
}
