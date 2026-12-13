/* How scrolling drives the film. Times are seconds in media/film.mp4. */
window.FILM = {
  desktop: { url: "media/film.mp4", bytes: 12551341 },
  phone: { url: "media/film_mobile.mp4", bytes: 6123213 },

  // t: film from/to (the same number twice = the film waits). h: scroll length, 100 = one screen.
  segments: [
    { t: [0, 7.4], h: 160, id: "home" },
    { t: [7.4, 12.7], h: 130 },
    { t: [12.7, 12.7], h: 90, id: "about" },
    { t: [12.7, 23.2], h: 190 },
    { t: [23.2, 27.4], h: 120 },
    { t: [27.4, 27.4], h: 110, id: "work" },
    { t: [27.4, 37.7], h: 230 },
    { t: [37.7, 37.7], h: 90, id: "skills" },
    { t: [37.7, 42.6], h: 130 },
    { t: [42.6, 42.6], h: 100, id: "resume" },
    { t: [42.6, 46.4], h: 110 },
    { t: [46.4, 46.4], h: 70, id: "contact" }
  ],

  // When each section fades in (first two numbers) and out (last two)
  windows: {
    home: [-2, -1, 7.5, 8.8],
    about: [11.2, 12.4, 13, 14.2],
    work: [25.5, 26, 27.6, 28.8],
    skills: [35.6, 36.4, 37.9, 39],
    resume: [41, 41.1, 42.9, 43.8],
    contact: [44, 45.2, 98, 99]
  },

  subject: [[4, .49], [9, .49], [12, .445], [12.7, .425], [14, .455], [18, .475], [22, .497], [32.4, .497], [33.6, .4], [35.5, .247], [37, .178], [38, .195], [44, .197], [45, .205]], // where he stands in the picture, 0 left to 1 right
  shift: [[0, .2], [8, .2], [12.4, .22], [14, .18], [18, 0], [23, 0], [26, -.235], [28, -.235], [32.4, -.235], [36.6, -.27]], // desktop: slide him right or left of centre
  desk: { x: .298, out: [36, 37.4] },                                             // the desk goes dark so the words can be read
  cards: { from: 25.8, gap: .45, time: .7, x: .5, y: .41 },                          // cards leave the laptop
  skills: { from: 36, gap: .07 },
  sheet: [41.25, 42.3],                                                             // resume follows his hands down
  frame: { draw: [44.2, 46.2], desktop: [.07, .072, .315, .985], phone: [.078, .068, .312, .56] }
};
