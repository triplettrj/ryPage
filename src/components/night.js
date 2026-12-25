// One sample night, 11 pm to 7 am. Hours past midnight carry on from 24.
export const NIGHT = [
  { hour: 23.7, kind: 'snore', name: 'Snoring', when: '11:42 pm, 14 minutes', seconds: 3, height: 30 },
  { hour: 24.97, kind: 'fart', name: 'The Squeaker', when: '12:58 am, 1 second', seconds: 1, height: 40 },
  { hour: 25.83, kind: 'talk', name: '“Tell the penguins I said hi”', when: '1:50 am, sleep talking', seconds: 0, height: 20 },
  { hour: 26.6, kind: 'fart', name: 'The Ninja', when: '2:36 am, 2 seconds, barely heard', seconds: 1.8, height: 14 },
  { hour: 27.68, kind: 'fart', name: 'The Trombone', when: '3:41 am, 5 seconds', seconds: 4.6, height: 62 },
  { hour: 28.6, kind: 'fart', name: 'The Classic', when: '4:36 am, 2 seconds', seconds: 2, height: 30 },
  { hour: 29.55, kind: 'fart', name: 'The Thunder', when: '5:33 am, 3 seconds, the loudest of the night', seconds: 3, height: 78 },
  { hour: 30.5, kind: 'fart', name: 'The Classic', when: '6:30 am, 2 seconds', seconds: 2, height: 34 },
];
export const COLORS = { fart: '#8cd973', snore: '#a899ff', talk: '#6cc8ff' };

/** Where on the chart an event sits, from 0 (11 pm) to 1 (7 am). */
export const dotAt = event => (event.hour - 23) / 8;
