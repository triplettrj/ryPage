// Sample data for the Training Ground demo. Every figure, customer, coach and order here is made up.
// Change words and numbers here; totals, headlines and to-do counts are worked out from them.

// Who sees what. To move a block to someone else, move its name to their list.
// tabs: the phone's bottom bar, as [label, icon, blocks]. side: blocks that sit in the narrow column on a computer.
const PEOPLE = {
  jasmine: {
    name: 'Jasmine', job: 'Equipment projects', brand: 'ew', accent: ['#d3262e', '#ee5a5f'],
    tabs: [['Today', 'today', ['kpis', 'todo']], ['Projects', 'build', ['projects']], ['Sales', 'shop', ['equipment', 'everywear']], ['Business', 'all', ['streams', 'sources']]],
    side: ['todo', 'everywear', 'sources']
  },
  ron: {
    name: 'Ron', job: 'Classes and floor', brand: 'tg', accent: ['#e0521f', '#ea6233'],
    tabs: [['Today', 'today', ['kpis', 'todo']], ['Classes', 'class', ['classes']], ['Floor', 'floor', ['hours', 'repairs']], ['Business', 'all', ['streams', 'sources']]],
    side: ['todo', 'repairs', 'sources']
  },
  kheng: {
    name: 'Kheng', job: 'Members and front desk', brand: 'tg', accent: ['#17808c', '#35a3b0'],
    tabs: [['Today', 'today', ['kpis', 'todo']], ['Members', 'members', ['visits', 'plans']], ['Spa', 'spa', ['spa']], ['Business', 'all', ['streams', 'sources']]],
    side: ['todo', 'spa', 'sources']
  }
};

// The systems the numbers come from: [name, what it sends]
const SOURCES = {
  app: ['Member app', 'Members, bookings, payments'],
  cp: ['ClassPass', 'Visits and payouts'],
  spa: ['Spa diary', 'Treatments and gaps'],
  rota: ['Coach rota', 'Shifts and cover'],
  line: ['LINE', 'Customer messages'],
  web: ['EveryWear shop', 'Online orders'],
  shopee: ['Shopee', 'EveryWear orders'],
  orders: ['East West orders', 'Equipment and projects']
};

// Turnkey projects. stage counts from 0 in STAGES. d: days from today to the next date. got: paid in the last 30 days.
const STAGES = ['Design', 'Quote', 'Deposit', 'Order', 'Install', 'Handover'];
const PROJECTS = [
  { id: 'school', name: 'School gym, Bang Na', value: 2850000, paid: 1995000, got: 855000, stage: 4, next: 'Rigs and turf finished', d: 3, kit: ['Two 6 m rigs', '14 benches', '180 sqm rubber floor', '20 m sled track'] },
  { id: 'hotel', name: 'Hotel gym, Phuket', value: 1640000, paid: 820000, got: 820000, stage: 3, next: 'Container clears port', d: 2, flag: 'Port needs a signed form', kit: ['Dumbbells to 40 kg', '8 cardio machines', 'Wall rack', 'Mirrors'] },
  { id: 'camp', name: 'Muay Thai camp, Chiang Mai', value: 1220000, paid: 854000, got: 0, stage: 4, next: 'Floor laid', d: 1, flag: 'Concrete is not level', kit: ['Bag frame for 12', 'Half rack', '120 sqm rubber floor'] },
  { id: 'condo', name: 'Condo gym, Thong Lo', value: 980000, paid: 0, got: 0, stage: 2, next: 'Deposit was due', d: -6, flag: 'Deposit is 6 days late', kit: ['Cable station', '6 cardio machines', 'Storage wall'] },
  { id: 'home', name: 'Home gym, Ari', value: 265000, paid: 238500, got: 106000, stage: 5, next: 'Walk-through with owner', d: 4, kit: ['Folding rack', 'Bar and plates', 'Rower'] },
  { id: 'office', name: 'Office gym, Sathorn', value: 740000, paid: 0, got: 0, stage: 1, next: 'Quote runs out', d: 5, flag: 'No reply for 9 days', kit: ['Small rig', 'Kettlebells', '4 bikes'] },
  { id: 'club', name: 'Sports club, Chonburi', value: 1900000, paid: 0, got: 0, stage: 0, next: 'Site visit', d: 6, kit: ['To be agreed after the visit'] }
];

// Last 30 days, in baht
const EQUIPMENT = [['Racks and rigs', 412000], ['Barbells and plates', 328500], ['Dumbbells and kettlebells', 214000], ['Cardio machines', 187000], ['Boxes, sleds and turf', 96400]];
const EVERYWEAR = [['Shopee', 58300], ['Online shop', 47900], ['Shop at the gym', 36700]];
const LOWSTOCK = [['Mint V Bra, size M', 3], ['Butt Huggers, size S', 5], ['Black tee, size L', 4]];
const PLANS = [['All access', 168, 4500], ['Open gym', 104, 3000]];     // plan, members, baht a month
const DROPINS = [['Drop-ins', 62, 1150]];
const YOGA = [['Class packs', 61600], ['Single classes', 26800]];
const SPA = [['Sports massage', 92400], ['Thai massage', 54600], ['Ice bath and sauna', 40200]];
const VISITS = { members: 3120, classpass: 1046, payout: 290 };          // visits in 30 days, baht ClassPass pays a visit
const WEEKS = [[668, 201], [684, 214], [702, 209], [691, 232], [715, 228], [709, 247], [733, 251], [748, 263]];   // member, ClassPass visits a week

// Today's classes: time, name, room, coach, member bookings, ClassPass bookings, places, waiting
const CLASSES = [
  ['07:00', 'CrossFit', 'Gym floor', 'Ben', 11, 3, 16, 0],
  ['08:15', 'Vinyasa flow', 'Yoga studio', 'Lena', 7, 4, 14, 0],
  ['09:30', 'Athlete Forever', 'Gym floor', 'Mai', 7, 1, 12, 0],
  ['12:00', 'HYROX', 'Gym floor', 'Art', 8, 6, 16, 0],
  ['17:30', 'CrossFit', 'Gym floor', '', 12, 3, 16, 0],
  ['18:00', 'Yin yoga', 'Yoga studio', 'Lena', 3, 2, 14, 0],
  ['18:45', 'HYROX', 'Gym floor', 'Ben', 12, 6, 18, 5],
  ['19:45', 'Strength', 'Gym floor', 'Art', 8, 2, 14, 0]
];
// Yesterday's check-ins by hour from 7 am: [members, ClassPass]
const HOURS = [[14, 4], [10, 3], [8, 4], [5, 2], [4, 1], [9, 6], [5, 2], [3, 1], [4, 2], [8, 3], [17, 5], [19, 8], [11, 4], [4, 1]];
const REPAIRS = [['Rower 3', 'Chain slips', 'Out of use'], ['Sled 2', 'Loose post', 'Out of use'], ['Yoga studio air con', 'Service due', 'Booked']];
// Spa today: time, treatment, guest ('' = free), price
const SPADAY = [['10:00', 'Sports massage', 'Nok', 1400], ['11:30', 'Thai massage', 'Emma', 900], ['13:00', 'Sports massage', '', 1400], ['14:30', 'Ice bath and sauna', 'Tom', 600], ['16:00', 'Thai massage', '', 900], ['17:30', 'Sports massage', 'Pim', 1400], ['19:00', 'Sports massage', 'Leo', 1400]];

// To-dos: whose, source, short title, lines of detail, button, what it says once done, and an optional record it belongs to
const TODOS = [
  { id: 'condo', who: 'jasmine', s: 'orders', t: 'Condo deposit is 6 days late', x: 'Thong Lo, ฿490,000', lines: [['Deposit, half the price', '฿490,000'], ['What it holds up', 'Rack and cardio order']], btn: 'Send a reminder', did: 'Reminder sent', to: ['project', 'condo'] },
  { id: 'port', who: 'jasmine', s: 'orders', t: 'Port needs a signed form', x: 'Hotel gym, Phuket', lines: [['Container', 'At the port'], ['If it waits', 'Install moves by a week']], btn: 'Mark as signed', did: 'Signed', to: ['project', 'hotel'] },
  { id: 'floor', who: 'jasmine', s: 'orders', t: 'Camp floor is not level', x: 'Chiang Mai, crew arrives tomorrow', lines: [['Found by', 'Install crew'], ['Fix', 'Levelling, one day']], btn: 'Move install by a day', did: 'Moved by a day', to: ['project', 'camp'] },
  { id: 'quote', who: 'jasmine', s: 'orders', t: 'Office quote has no reply', x: 'Sathorn, ฿740,000, sent 9 days ago', lines: [['Quote', '฿740,000'], ['Runs out', 'In 5 days']], btn: 'Follow up', did: 'Followed up', to: ['project', 'office'] },
  { id: 'mint', who: 'jasmine', s: 'web', t: 'Three EveryWear sizes are running out', x: 'Mint V Bra M has 3 left', lines: LOWSTOCK.map(([a, n]) => [a, n + ' left']), btn: 'Reorder all three', did: 'Reordered' },
  { id: 'coach', who: 'ron', s: 'rota', t: '5:30 pm CrossFit has no coach', x: '15 people booked', lines: [['Free tonight', 'Ben, Mai'], ['Booked', '15 of 16']], btn: 'Ask Ben and Mai', did: 'Coaches asked', to: ['class', 4] },
  { id: 'yin', who: 'ron', s: 'app', t: 'Yin yoga is a third full', x: '6:00 pm, 9 places open', lines: [['Booked', '5 of 14'], ['Went to Yin yoga last month', '23 members']], btn: 'Invite the 23 regulars', did: 'Invites sent', to: ['class', 5] },
  { id: 'wait', who: 'ron', s: 'app', t: '5 people are waiting for HYROX', x: '6:45 pm is full', lines: [['Waiting', '5'], ['Room for', '4 more with a second coach']], btn: 'Add 4 places', did: '4 places added', to: ['class', 6] },
  { id: 'rower', who: 'ron', s: 'rota', t: 'Rower 3 and Sled 2 are out of use', x: 'HYROX needs both at 6:45 pm', lines: REPAIRS.slice(0, 2).map(r => [r[0], r[1]]), btn: 'Ask East West to fix', did: 'Repair requested' },
  { id: 'cards', who: 'kheng', s: 'app', t: '4 membership payments failed', x: 'Worth ฿15,000', lines: [['Anna K., All access', '฿4,500'], ['Somchai P., All access', '฿4,500'], ['Marc D., Open gym', '฿3,000'], ['Fern T., Open gym', '฿3,000']], btn: 'Send 4 payment links', did: 'Links sent' },
  { id: 'cpjoin', who: 'kheng', s: 'cp', t: '7 ClassPass regulars could join', x: 'Each came 6 times or more this month', lines: [['Visits between them', '51'], ['Paid by ClassPass', '฿14,790'], ['On All access', '฿31,500']], btn: 'Offer a first month', did: 'Offers sent' },
  { id: 'line', who: 'kheng', s: 'line', t: '6 LINE messages have no answer', x: 'Oldest is 3 hours old', lines: [['Prices', '3'], ['Spa bookings', '2'], ['Freeze a membership', '1']], btn: 'Take these', did: 'Taken' },
  { id: 'spagap', who: 'kheng', s: 'spa', t: 'Two spa slots are free today', x: '1:00 pm and 4:00 pm, ฿2,300', lines: [['1:00 pm, Sports massage', '฿1,400'], ['4:00 pm, Thai massage', '฿900']], btn: 'Offer to today’s classes', did: 'Offer sent' }
];
