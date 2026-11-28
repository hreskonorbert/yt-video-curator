export const fixtureReferences = new Map([
  ['demoMars001', { title: 'Mars rover documentary: inside the mission', style: 'Calm technical documentary' }],
  ['demoMars002', { title: 'I BUILT A MARS ROVER IN 24 HOURS!!!', style: 'High-energy timed stunt challenge' }],
]);

export const samples = ['demoMars001', 'demoMars002'];

export const batches = [
  [
    { id: 'demoCard001', title: 'Mars rover documentary: climbing an ancient crater', format: 'video', style: 'Calm technical documentary', duration: '28:04' },
    { id: 'demoCard002', title: 'I BUILT A MARS ROVER IN ONE DAY!!!', format: 'video', style: 'High-energy timed stunt challenge', duration: '19:12' },
    { id: 'demoCard003', title: 'How rain gardens help cities', format: 'video', style: 'Grounded educational explainer', duration: '12:33' },
    { id: 'demoCard004', title: 'One quick way to test a battery', format: 'video', style: 'Practical how-to', duration: '0:28' },
    { id: 'demoCard005', title: 'A rover wheel up close', format: 'short', style: 'Quick clip', duration: '0:24' },
    { id: 'shorts-shelf', title: 'Shorts', format: 'shorts-shelf', clips: ['A robot outtake', 'Thirty seconds of red sand'] },
  ],
  [
    { id: 'demoCard006', title: 'How a robot explores the red planet', format: 'video', style: 'Calm technical documentary', duration: '23:48' },
    { id: 'demoCard007', title: 'I SPENT 24 HOURS IN AN UNDERWATER CITY!!!', format: 'video', style: 'High-energy timed stunt challenge', duration: '16:07' },
    { id: 'demoCard008', title: 'The fastest habitat build', format: 'short', style: 'Quick clip', duration: '0:41' },
    { id: 'demoCard009', title: 'An unrecognized recommendation', format: 'unknown' },
  ],
];
