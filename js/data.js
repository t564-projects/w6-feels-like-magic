// The discoveries, in the order they happened.
// d = distance from Earth in metres. It sets how far out the discovery floats (log scale).
// kind = which 3D model scene.js draws for it.

export const EVENTS = [
  {
    year: -130, yearLabel: 'c. 130 BCE', title: 'Hipparchus charts the stars', short: 'Hipparchus',
    kind: 'cluster', d: 1e18, dist: 'Hundreds of light-years',
    story: 'Hipparchus of Nicaea builds one of the first star catalogues and ranks stars by brightness on a scale of six steps. Astronomers still use a descendant of that scale, called magnitude, today.',
  },
  {
    year: 1054, yearLabel: '1054', title: 'A "guest star" appears', short: 'Crab supernova',
    kind: 'supernova', d: 6.1e19, dist: 'About 6,500 light-years',
    story: 'Astronomers in China, Japan and the Arab world record a new star so bright it can be seen in daylight for 23 days. It was a dying star exploding. Its glowing remains are the Crab Nebula.',
  },
  {
    year: 1543, yearLabel: '1543', title: 'Copernicus puts the Sun at the centre', short: 'Copernicus',
    kind: 'sun', d: 1.5e11, dist: '8 light-minutes',
    story: 'Nicolaus Copernicus publishes his idea that Earth and the other planets travel around the Sun. It overturns more than a thousand years of thinking that everything circled the Earth.',
  },
  {
    year: 1610, yearLabel: '1610', title: 'Galileo finds moons around Jupiter', short: "Galileo's moons",
    kind: 'jupiter', d: 7.8e11, dist: '43 light-minutes',
    story: 'Galileo points a new telescope at Jupiter and sees four little lights that change place night after night. They are moons, and they orbit Jupiter, so not everything circles the Earth.',
  },
  {
    year: 1655, yearLabel: '1655', title: 'Huygens: Titan and the rings of Saturn', short: 'Saturn & Titan',
    kind: 'saturn', d: 1.4e12, dist: '80 light-minutes',
    story: 'Christiaan Huygens discovers Saturn\'s big moon Titan in 1655, and a few years later explains that the odd "arms" other astronomers saw on Saturn are really a thin, flat ring.',
  },
  {
    year: 1781, yearLabel: '1781', title: 'Herschel discovers Uranus', short: 'Uranus',
    kind: 'uranus', d: 2.9e12, dist: '2.7 light-hours',
    story: 'William Herschel spots something that is not a star while scanning the sky. It is a new planet, the first found with a telescope, and it doubles the known size of the solar system.',
  },
  {
    year: 1838, yearLabel: '1838', title: 'Bessel measures the distance to a star', short: '61 Cygni',
    kind: 'star', d: 1.08e17, dist: 'About 11 light-years',
    opts: { color: 0xffc27a },
    story: 'Friedrich Bessel watches the star 61 Cygni shift ever so slightly as Earth moves around the Sun. That tiny wobble (parallax) gives the first honest distance to a star, and shows how huge space really is.',
  },
  {
    year: 1846, yearLabel: '1846', title: 'Neptune, found with mathematics', short: 'Neptune',
    kind: 'neptune', d: 4.5e12, dist: '4 light-hours',
    story: 'Urbain Le Verrier calculates where an unseen planet must be to explain Uranus\'s wobble. Astronomers in Berlin point their telescope there and find Neptune the same night.',
  },
  {
    year: 1925, yearLabel: '1925', title: 'Hubble: Andromeda is another galaxy', short: 'Andromeda',
    kind: 'galaxy', d: 2.4e22, dist: '2.5 million light-years',
    story: 'Edwin Hubble measures the distance to a pulsing star in the Andromeda "nebula" and finds it is far outside the Milky Way. Our galaxy is just one among many.',
  },
  {
    year: 1929, yearLabel: '1929', title: 'The universe is expanding', short: 'Expanding universe',
    kind: 'expansion', d: 3e23, dist: 'Galaxies tens of millions of light-years away',
    opts: { accel: false },
    story: 'Hubble finds that the farther away a galaxy is, the faster it moves away from us. Space itself is stretching, which means the universe had a beginning.',
  },
  {
    year: 1930, yearLabel: '1930', title: 'Clyde Tombaugh finds Pluto', short: 'Pluto',
    kind: 'pluto', d: 5.9e12, dist: '5.5 light-hours',
    story: 'Clyde Tombaugh compares photographs of the same patch of sky taken days apart and sees a dot that moved. Pluto was the ninth planet until 2006, when it became a dwarf planet.',
  },
  {
    year: 1963, yearLabel: '1963', title: 'Quasars: lighthouses of the early universe', short: 'Quasar 3C 273',
    kind: 'quasar', d: 2.2e25, dist: 'About 2.4 billion light-years',
    story: 'Maarten Schmidt realises a faint "star" called 3C 273 is incredibly far away and outshines a whole galaxy. A giant black hole feeding on gas powers it.',
  },
  {
    year: 1965, yearLabel: '1965', title: 'The afterglow of the Big Bang', short: 'Cosmic microwave background',
    kind: 'cmb', d: 1.3e26, dist: 'The edge of what we can see',
    story: 'Arno Penzias and Robert Wilson cannot get rid of a faint hiss in their radio antenna. It is the oldest light in the universe, released about 380,000 years after the Big Bang.',
  },
  {
    year: 1967, yearLabel: '1967', title: 'Jocelyn Bell Burnell finds a pulsar', short: 'First pulsar',
    kind: 'pulsar', d: 2.2e19, dist: 'About 2,300 light-years',
    story: 'As a student, Jocelyn Bell Burnell notices a radio signal that pulses every 1.33 seconds, like a clock. It comes from a spinning neutron star, a city-sized ball of matter heavier than the Sun.',
  },
  {
    year: 1969, yearLabel: '1969', title: 'Humans walk on the Moon', short: 'Apollo 11',
    kind: 'moon', d: 3.84e8, dist: '1.3 light-seconds',
    story: 'On 20 July, Neil Armstrong and Buzz Aldrin step onto the Moon while Michael Collins orbits above. It is the farthest any humans have ever travelled.',
  },
  {
    year: 1971, yearLabel: '1971', title: 'Cygnus X-1: a black hole at last?', short: 'Cygnus X-1',
    kind: 'blackhole', d: 6.8e19, dist: 'About 7,000 light-years',
    opts: { hot: 0x9cc8ff, companion: true, jet: false },
    story: 'A bright X-ray source in the constellation Cygnus orbits a blue star but is itself invisible. It is the first object widely accepted to be a black hole.',
  },
  {
    year: 1995.8, yearLabel: '1995', title: 'The first planet around a Sun-like star', short: '51 Pegasi b',
    kind: 'exoplanet', d: 4.7e17, dist: '50 light-years',
    opts: { star: 0xfff0b0, planets: [{ a: 1.6, r: 0.32, c: 0xff9a5a, s: 1.9 }] },
    story: 'Michel Mayor and Didier Queloz find a planet circling a star like our Sun. A giant, it whips around in just four days. The planet-hunting era starts here.',
  },
  {
    year: 1995.95, yearLabel: '1995', title: 'Hubble Deep Field', short: 'Hubble Deep Field',
    kind: 'deepfield', d: 1e25, dist: 'Billions of light-years',
    opts: { count: 70, arcs: false },
    story: 'The Hubble Space Telescope stares at a tiny, apparently empty patch of sky for ten days. The picture shows about 3,000 galaxies. Every dot is a whole galaxy.',
  },
  {
    year: 1998, yearLabel: '1998', title: 'The expansion is speeding up', short: 'Dark energy',
    kind: 'expansion', d: 5e25, dist: 'Exploding stars billions of light-years away',
    opts: { accel: true },
    story: 'By watching distant exploding stars, two teams find that the universe is not just expanding, it is accelerating. An unknown "dark energy" seems to be pushing space apart.',
  },
  {
    year: 2004, yearLabel: '2004', title: 'Rovers find signs of water on Mars', short: 'Spirit & Opportunity',
    kind: 'mars', d: 2.3e11, dist: '4 to 20 light-minutes',
    story: 'Twin rovers Spirit and Opportunity land on Mars. They find rocks that only form in water. Opportunity was meant to last 90 days and worked for about 14 years.',
  },
  {
    year: 2012, yearLabel: '2012', title: 'Voyager 1 leaves the Sun\'s bubble', short: 'Voyager 1',
    kind: 'probe', d: 1.8e13, dist: '17 light-hours',
    story: 'Launched in 1977, Voyager 1 crosses into interstellar space, the first human-made object to do so. It carries a golden record with sounds and pictures of Earth.',
  },
  {
    year: 2014, yearLabel: '2014', title: 'Kepler finds worlds by the hundreds', short: 'Kepler planets',
    kind: 'kepler', d: 3e19, dist: 'Thousands of light-years',
    story: 'NASA\'s Kepler telescope watches stars for tiny dips in their light as planets cross in front. In one announcement it adds 715 newly confirmed planets, and it ends up finding thousands.',
  },
  {
    year: 2015, yearLabel: '2015', title: 'LIGO hears spacetime ripple', short: 'Gravitational waves',
    kind: 'waves', d: 1.2e25, dist: 'About 1.3 billion light-years',
    story: 'Two black holes crash into each other and shake space itself. The ripples reach Earth after more than a billion years, and LIGO feels them. Einstein predicted this a century before.',
  },
  {
    year: 2017, yearLabel: '2017', title: 'TRAPPIST-1: seven Earth-sized worlds', short: 'TRAPPIST-1',
    kind: 'exoplanet', d: 3.8e17, dist: '40 light-years',
    opts: {
      star: 0xff6a3a, starSize: 0.5,
      planets: [
        { a: 0.9, r: 0.13, c: 0xd8b48a, s: 3.0 }, { a: 1.25, r: 0.14, c: 0xc2d4de, s: 2.3 },
        { a: 1.6, r: 0.16, c: 0x7fb3d9, s: 1.8 }, { a: 1.95, r: 0.15, c: 0x62a37a, s: 1.45 },
        { a: 2.35, r: 0.15, c: 0x9fc4e8, s: 1.1 }, { a: 2.8, r: 0.17, c: 0xd9c9a3, s: 0.85 },
        { a: 3.3, r: 0.12, c: 0xe8e8f0, s: 0.65 },
      ],
    },
    story: 'A small, dim red star only 40 light-years away is found to have seven planets about the size of Earth. Three sit where liquid water could exist.',
  },
  {
    year: 2019, yearLabel: '2019', title: 'The first picture of a black hole', short: 'M87*',
    kind: 'blackhole', d: 5.2e23, dist: '55 million light-years',
    opts: { hot: 0xff8a3a, jet: true },
    story: 'Eight radio telescopes across the planet work together as one Earth-sized eye. They capture the glowing ring around the black hole in galaxy M87, which weighs about 6.5 billion Suns.',
  },
  {
    year: 2022.35, yearLabel: '2022', title: 'Our own galaxy\'s black hole', short: 'Sagittarius A*',
    kind: 'blackhole', d: 2.5e20, dist: '26,000 light-years',
    opts: { hot: 0xff6a8a, jet: false },
    story: 'The same Earth-sized telescope images Sagittarius A*, the supermassive black hole at the heart of the Milky Way. It has about 4 million times the mass of our Sun.',
  },
  {
    year: 2022.55, yearLabel: '2022', title: 'JWST shows the early universe', short: 'Webb Deep Field',
    kind: 'deepfield', d: 4.4e25, dist: 'Light that is 4.6 billion years old',
    opts: { count: 55, arcs: true, jwst: true },
    story: 'The James Webb Space Telescope\'s first picture shows a cluster of galaxies so heavy that it bends light behind it into glowing arcs. Many of the dots are galaxies from the early universe.',
  },
  {
    year: 2022.9, yearLabel: '2022', title: 'JWST smells the air of another world', short: 'WASP-39b',
    kind: 'atmosphere', d: 6.6e18, dist: 'About 700 light-years',
    story: 'Starlight filtering through the atmosphere of the giant planet WASP-39b carries a fingerprint. Webb reads it and finds carbon dioxide, the first clear detection on a planet beyond our solar system.',
  },
];
