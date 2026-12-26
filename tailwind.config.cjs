module.exports = {
  content: ['./index.html', './journey.js', './product.js'],
  theme: {
    extend: {
      colors: {
        parchment: '#f7f1e3', parchmentDark: '#ede2cb', ink: '#2c221e',
        inkLight: '#5a4a42', sage: '#4a6b53', sageLight: '#e3ebe5',
        amberShell: '#d49b35', amberLight: '#fdf3df',
        slateRain: '#5a738e', slateLight: '#e6edf3'
      },
      fontFamily: {
        serif: ['"Noto Serif TC"', 'serif'],
        sans: ['"Noto Sans TC"', 'sans-serif']
      }
    }
  }
};
