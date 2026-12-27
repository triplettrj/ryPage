// Sample data for the Training Ground demo. Every figure, customer, coach and order here is made up.
// Change words and numbers here; totals, headlines and to-do counts are worked out from them.

// Who sees what. To move a block to someone else, move its name to their list.
// tabs: [label, icon, wide column, narrow column]. On a phone the narrow column follows the wide one.
// Every block is also listed under All, whoever it belongs to. Money is the same for all three.
const MONEY = ['Money', 'money', ['profit', 'compare', 'cash', 'payroll'], ['bills', 'owed', 'tax', 'report', 'running']];
const EVERYTHING = ['All', 'all', ['index'], []];
const LINKS = ['Connections', 'link', ['linksum', 'links'], []];   // on a phone this one is opened from Today and All, not the bottom bar
const PEOPLE = {
  jasmine: {
    name: 'Jasmine', job: 'Equipment projects', accent: ['#d3262e', '#ee5a5f'],
    tabs: [['Today', 'today', ['todo', 'mygoals', 'brief'], ['week']], ['Projects', 'build', ['projects', 'budgets', 'quotes'], ['shipments', 'installs', 'aftercare']], ['Stock', 'shop', ['equipment', 'eqstock', 'sizes'], ['everywear', 'purchase']], MONEY, EVERYTHING, LINKS]
  },
  ron: {
    name: 'Ron', job: 'Classes, coaches and upkeep', accent: ['#e0521f', '#ea6233'],
    tabs: [['Today', 'today', ['todo', 'classes'], ['mygoals', 'week', 'opening', 'brief']], ['Gym', 'floor', ['fill', 'hours', 'upkeep'], ['repairs', 'cleaning', 'power', 'safety']], ['Team', 'members', ['shifts', 'coaches'], ['leave', 'certs']], MONEY, EVERYTHING, LINKS]
  },
  kheng: {
    name: 'Kheng', job: 'Members, front desk and spa', accent: ['#17808c', '#35a3b0'],
    tabs: [['Today', 'today', ['todo', 'spa'], ['mygoals', 'week', 'till', 'brief']], ['Members', 'members', ['visits', 'plans', 'growth', 'trials'], ['renewals', 'pt', 'requests', 'ads']], ['Spa', 'spa', ['spa', 'therapists'], ['treatments', 'supplies']], MONEY, EVERYTHING, LINKS]
  }
};
// How the All screen groups the blocks
const INDEX = {
  'Goals and alerts': ['goals', 'morning', 'alerts'],
  Money: ['profit', 'compare', 'cash', 'bills', 'owed', 'payroll', 'tax', 'running', 'till', 'streams', 'report'],
  Team: ['shifts', 'coaches', 'therapists', 'leave', 'certs'],
  'Gym and yoga': ['classes', 'fill', 'hours', 'opening'],
  Upkeep: ['upkeep', 'repairs', 'cleaning', 'power', 'safety'],
  Members: ['plans', 'visits', 'growth', 'trials', 'renewals', 'pt', 'requests', 'ads'],
  Spa: ['spa', 'treatments', 'supplies'],
  Projects: ['projects', 'budgets', 'quotes', 'shipments', 'installs', 'aftercare'],
  'Shop and stock': ['equipment', 'eqstock', 'everywear', 'sizes', 'purchase'],
  Paperwork: ['papers']
};

// The systems the numbers come from: [name, what it sends]
const SOURCES = {
  app: ['Member app', 'Members, bookings, payments'],
  cp: ['ClassPass', 'Visits and payouts'],
  spa: ['Spa diary', 'Treatments and gaps'],
  rota: ['Staff rota', 'Shifts, leave and hours'],
  pay: ['Payroll sheet', 'Pay, commission and overtime'],
  books: ['Accounts', 'Bills, bank and tax dates'],
  log: ['Upkeep log', 'Repairs, cleaning and safety'],
  line: ['LINE', 'Customer messages'],
  web: ['EveryWear shop', 'Online orders'],
  shopee: ['Shopee', 'EveryWear orders'],
  orders: ['East West orders', 'Equipment and projects'],
  docs: ['Document folder', 'Licences and contracts']
};

const UPDATED = '8:40 am';

// The Connections page. For each system: how often it sends, when it last did, and each piece of information
// taken from it: [what, the blocks that use it, and only if it is late: how often, days since, how late, the to-do that chases it].
// stop: the connection is down until that to-do is done. The blocks listed here also decide which cards wait during an update.
const FEEDS = {
  app: { every: 'Every 15 minutes', at: UPDATED, items: [['Members and plans', ['plans', 'growth', 'renewals', 'goals']], ['Membership payments', ['plans', 'profit', 'streams', 'compare', 'goals']], ['Class bookings', ['classes', 'fill', 'coaches', 'goals']], ['Check-ins', ['hours', 'visits', 'goals']], ['Trials', ['trials', 'ads', 'goals']], ['Personal training sessions', ['pt']], ['Yoga packs', ['profit', 'streams', 'compare', 'goals']], ['Front desk sales', ['till']]] },
  cp: { every: 'Every morning', at: '6:00 am', items: [['Visits', ['visits', 'hours', 'goals']], ['Class bookings', ['classes', 'fill']], ['Payouts', ['owed', 'profit', 'streams', 'compare', 'goals']]] },
  spa: { every: 'Every 15 minutes', at: UPDATED, items: [['Appointments', ['spa']], ['Treatments sold', ['treatments', 'profit', 'streams', 'compare', 'goals']], ['Therapist hours', ['therapists']], ['Supplies count', ['supplies'], 'Every week', 9, '2 days late', 'count']] },
  rota: { every: 'Every 15 minutes', at: UPDATED, items: [['Shifts', ['shifts', 'payroll']], ['Class coaches', ['classes', 'coaches']], ['Leave', ['leave']], ['Install crews', ['installs']]] },
  pay: { every: 'Every evening', at: 'Yesterday, 9:00 pm', items: [['Base pay', ['payroll', 'profit', 'compare', 'goals']], ['Overtime and extras', ['payroll', 'profit']], ['Commission', ['therapists', 'payroll']]] },
  books: { every: 'Every morning', at: '6:00 am', items: [['Bank balance', ['cash']], ['Bills', ['bills', 'purchase']], ['Costs', ['running', 'profit', 'budgets', 'ads', 'compare', 'goals']], ['Card and QR payments', ['till']], ['Electricity', ['power']], ['Tax dates', ['tax']]] },
  log: { every: 'Every 15 minutes', at: UPDATED, items: [['Maintenance jobs', ['upkeep', 'goals']], ['Broken equipment', ['repairs']], ['Cleaning', ['cleaning']], ['Open and close checks', ['opening']], ['Safety reports', ['safety']]] },
  line: { every: 'Every 15 minutes', at: UPDATED, items: [['Customer messages', ['requests']]] },
  web: { every: 'Every hour', at: '8:00 am', items: [['Orders', ['everywear', 'profit', 'streams', 'compare', 'goals']], ['Stock by size', ['sizes']]] },
  shopee: { every: 'Every hour', at: 'Yesterday, 9:10 pm', stop: 'shopee', items: [['Orders', ['everywear', 'profit', 'streams', 'compare', 'goals']], ['Stock by size', ['sizes']]] },
  orders: { every: 'Every hour', at: '8:00 am', items: [['Projects and payments', ['projects', 'owed', 'profit', 'streams', 'compare', 'goals']], ['Project costs', ['budgets']], ['Quotes', ['quotes']], ['Equipment sales', ['equipment', 'profit', 'streams', 'compare', 'goals']], ['Equipment stock', ['eqstock']], ['Shipments', ['shipments']], ['Orders to suppliers', ['purchase']], ['Installs and service visits', ['installs', 'aftercare']]] },
  docs: { every: 'Every morning', at: '6:00 am', items: [['Licences and insurance', ['papers']], ['Contracts', ['papers']], ['Staff certificates', ['certs']]] }
};

// The 30 days before, in baht, to compare with. The last 30 days are worked out from the figures below.
const BEFORE = { 'Gym projects': 1410000, 'Equipment sales': 1196000, Memberships: 1096500, ClassPass: 262450, Spa: 196800, EveryWear: 118600, 'Yoga studio': 91200, Profit: 1420000 };
// The four months before that, oldest first, for the small charts
const TREND = { 'Gym projects': [980000, 1260000, 1120000, 1530000], 'Equipment sales': [1012000, 1068000, 1143000, 1121000], Memberships: [1021000, 1043500, 1062000, 1088000], ClassPass: [218000, 231500, 226000, 249000], Spa: [161000, 172500, 188000, 181400], EveryWear: [92000, 104500, 131000, 126200], 'Yoga studio': [74000, 79500, 83000, 94600] };
// Goals: who ('all' is the whole business), what is measured (MEASURES in app.js), the goal
const GOALS = [['all', 'income', 5000000], ['all', 'profit', 1700000], ['jasmine', 'projects', 2000000], ['jasmine', 'equipment', 1300000], ['jasmine', 'everywear', 150000], ['ron', 'checkins', 1050], ['ron', 'full', 70], ['ron', 'upkeep', 8], ['kheng', 'members', 280], ['kheng', 'spa', 200000], ['kheng', 'trials', 40]];
// Alerts: what, who gets it, the to-do it last told them about, when that was, and whether it starts switched on
const ALERTS = [
  ['A system stops sending', 'jasmine ron kheng', 'shopee', 'yesterday, 10:15 pm', 1],
  ['Cash will drop below ฿1,500,000', 'jasmine ron kheng', '', '', 1],
  ['A project may go over budget', 'jasmine', 'over', 'yesterday, 5:30 pm', 1],
  ['A project payment is late', 'jasmine', 'condo', '6 days ago', 1],
  ['A clothing size is running out', 'jasmine', 'mint', 'today, 8:00 am', 1],
  ['A quote has no reply for a week', 'jasmine', 'quote', '2 days ago', 0],
  ['A class today has no coach', 'ron', 'coach', 'today, 6:30 am', 1],
  ['A machine goes out of use', 'ron', 'rower', 'yesterday, 4:10 pm', 1],
  ['A maintenance job is late', 'ron', 'filters', 'today, 7:00 am', 1],
  ['A class has a waiting list', 'ron', 'wait', 'yesterday, 8:20 pm', 0],
  ['A membership payment fails', 'kheng', 'cards', 'today, 6:15 am', 1],
  ['A bill is late', 'kheng', 'oil', '2 days ago', 1],
  ['A LINE message waits 2 hours', 'kheng', 'line', 'today, 7:40 am', 1],
  ['A spa slot is still free today', 'kheng', 'spagap', 'today, 7:00 am', 0]
];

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
  { id: 'over', who: 'jasmine', s: 'orders', t: 'Camp project is going over budget', x: 'Chiang Mai, ฿35,000 over', lines: [['Budget for costs', '฿870,000'], ['Likely total', '฿905,000'], ['Reason', 'Levelling the floor']], btn: 'Ask for a price change', did: 'Price change asked for', to: ['project', 'camp'] },
  { id: 'filters', who: 'ron', to: ['board', 'upkeep'], s: 'log', t: 'Air con filters are a day late', x: 'Gym floor, 4 units', lines: [['Due', 'Yesterday'], ['Takes', '40 minutes']], btn: 'Give it to Somsak', did: 'Given to Somsak' },
  { id: 'oil', who: 'kheng', to: ['board', 'bills'], s: 'books', t: 'Spa supplies bill is 2 days late', x: '฿8,300', lines: [['For', 'Massage oil and towels'], ['Amount', '฿8,300']], btn: 'Mark as paid', did: 'Paid' },
  { id: 'condo', who: 'jasmine', s: 'orders', t: 'Condo deposit is 6 days late', x: 'Thong Lo, ฿490,000', lines: [['Deposit, half the price', '฿490,000'], ['What it holds up', 'Rack and cardio order']], btn: 'Send a reminder', did: 'Reminder sent', to: ['project', 'condo'] },
  { id: 'port', who: 'jasmine', s: 'orders', t: 'Port needs a signed form', x: 'Hotel gym, Phuket', lines: [['Container', 'At the port'], ['If it waits', 'Install moves by a week']], btn: 'Mark as signed', did: 'Signed', to: ['project', 'hotel'] },
  { id: 'floor', who: 'jasmine', s: 'orders', t: 'Camp floor is not level', x: 'Chiang Mai, crew arrives tomorrow', lines: [['Found by', 'Install crew'], ['Fix', 'Levelling, one day']], btn: 'Move install by a day', did: 'Moved by a day', to: ['project', 'camp'] },
  { id: 'quote', who: 'jasmine', s: 'orders', t: 'Office quote has no reply', x: 'Sathorn, ฿740,000, sent 9 days ago', lines: [['Quote', '฿740,000'], ['Runs out', 'In 5 days']], btn: 'Follow up', did: 'Followed up', to: ['project', 'office'] },
  { id: 'mint', who: 'jasmine', s: 'web', to: ['board', 'sizes'], t: 'Three EveryWear sizes are running out', x: 'Mint V Bra M has 3 left', lines: LOWSTOCK.map(([a, n]) => [a, n + ' left']), btn: 'Reorder all three', did: 'Reordered' },
  { id: 'coach', who: 'ron', s: 'rota', t: '5:30 pm CrossFit has no coach', x: '15 people booked', lines: [['Free tonight', 'Ben, Mai'], ['Booked', '15 of 16']], btn: 'Ask Ben and Mai', did: 'Coaches asked', to: ['class', 4] },
  { id: 'yin', who: 'ron', s: 'app', t: 'Yin yoga is a third full', x: '6:00 pm, 9 places open', lines: [['Booked', '5 of 14'], ['Went to Yin yoga last month', '23 members']], btn: 'Invite the 23 regulars', did: 'Invites sent', to: ['class', 5] },
  { id: 'wait', who: 'ron', s: 'app', t: '5 people are waiting for HYROX', x: '6:45 pm is full', lines: [['Waiting', '5'], ['Room for', '4 more with a second coach']], btn: 'Add 4 places', did: '4 places added', to: ['class', 6] },
  { id: 'rower', who: 'ron', s: 'log', to: ['board', 'repairs'], t: 'Rower 3 and Sled 2 are out of use', x: 'HYROX needs both at 6:45 pm', lines: REPAIRS.slice(0, 2).map(r => [r[0], r[1]]), btn: 'Ask East West to fix', did: 'Repair requested' },
  { id: 'cards', who: 'kheng', s: 'app', to: ['board', 'plans'], t: '4 membership payments failed', x: 'Worth ฿15,000', lines: [['Anna K., All access', '฿4,500'], ['Somchai P., All access', '฿4,500'], ['Marc D., Open gym', '฿3,000'], ['Fern T., Open gym', '฿3,000']], btn: 'Send 4 payment links', did: 'Links sent' },
  { id: 'cpjoin', who: 'kheng', s: 'cp', t: '7 ClassPass regulars could join', x: 'Each came 6 times or more this month', lines: [['Visits between them', '51'], ['Paid by ClassPass', '฿14,790'], ['On All access', '฿31,500']], btn: 'Offer a first month', did: 'Offers sent' },
  { id: 'line', who: 'kheng', s: 'line', t: '6 LINE messages have no answer', x: 'Oldest is 3 hours old', lines: [['Prices', '3'], ['Spa bookings', '2'], ['Freeze a membership', '1']], btn: 'Take these', did: 'Taken' },
  { id: 'spagap', who: 'kheng', s: 'spa', to: ['board', 'spa'], t: 'Two spa slots are free today', x: '1:00 pm and 4:00 pm, ฿2,300', lines: [['1:00 pm, Sports massage', '฿1,400'], ['4:00 pm, Thai massage', '฿900']], btn: 'Offer to today’s classes', did: 'Offer sent' },
  { id: 'shopee', who: 'jasmine', s: 'shopee', to: ['link', 'shopee'], t: 'Shopee needs signing in again', x: 'Nothing new since yesterday, 9:10 pm', lines: [['Waiting', 'Shopee orders and stock'], ['Still working', 'Online shop, shop at the gym']], btn: 'Sign in again', did: 'Signed in' },
  { id: 'count', who: 'kheng', s: 'spa', to: ['link', 'spa'], t: 'Spa supplies count is 2 days late', x: 'Last counted 9 days ago', lines: [['Should be', 'Every week'], ['Counted by', 'Dao']], btn: 'Ask Dao to count', did: 'Dao asked' }
];

/* ---------- the rest of what the business keeps track of ----------
   d is always days from today; a minus number is late. */

// Staff are invented. Jasmine, Ron and Kheng are left out of pay on purpose.
// name, job, part of the business, base pay a month, extras [what, amount], leave days left, this week's shifts (E early, L late, D day, H leave, - off), from today
const STAFF = [
  ['Ben', 'Coach', 'Gym', 42000, [['Personal training', 9600]], 6, 'EDL-ED-'],
  ['Mai', 'Coach', 'Gym', 38000, [['Personal training', 6400]], 4, 'E-LEEHH'],
  ['Art', 'Coach', 'Gym', 40000, [['Personal training', 8000], ['Overtime', 1800]], 8, 'LL-LLE-'],
  ['Lena', 'Yoga teacher', 'Yoga studio', 34000, [['Extra classes', 2400]], 9, 'DD-DD-E'],
  ['Dao', 'Therapist', 'Spa', 24000, [['Commission', 14200]], 5, 'DDD-DD-'],
  ['Fah', 'Therapist', 'Spa', 22000, [['Commission', 10800]], 7, 'L-LLL-L'],
  ['Gift', 'Front desk', 'Shared', 21000, [['Overtime', 1200]], 3, 'EEE-EE-'],
  ['Ploy', 'Front desk', 'Shared', 19500, [], 10, 'LL-LL-L'],
  ['Somsak', 'Cleaning and upkeep', 'Shared', 16500, [['Overtime', 900]], 6, 'EEEEE--'],
  ['June', 'Shop and orders', 'EveryWear', 20000, [['Commission', 2800]], 8, 'DDDDD--'],
  ['Chai', 'Install lead', 'Gym projects', 36000, [['Travel days', 4500]], 2, 'DDDDDD-'],
  ['Wit', 'Install crew', 'Gym projects', 22000, [['Travel days', 3600]], 5, 'DDDDDD-']
];
const PAYDAY = 6;
const LEAVE = [['Mai', 'Holiday, 2 days', 5, 'Approved'], ['Chai', 'Family visit, 3 days', 16, 'Asked'], ['Ploy', 'Holiday, 4 days', 24, 'Asked']];
const CERTS = [['Ben', 'First aid', 12], ['Lena', 'Work permit', 41], ['Art', 'Coaching certificate', 64], ['Dao', 'Massage licence', 118], ['Fah', 'Massage licence', 203]];
const COACHES = [['Ben', 'CrossFit, HYROX', 14, 88], ['Art', 'HYROX, Strength', 12, 81], ['Mai', 'Athlete Forever, CrossFit', 11, 74], ['Lena', 'Yoga', 12, 61]];   // classes this week, % full
const THERAPISTS = [['Dao', 71, 92400, 14200], ['Fah', 64, 94800, 10800]];   // % of hours booked, sales, commission

// Money, last 30 days in baht. Direct costs leave out pay, which comes from STAFF.
const PARTS = [['Gym projects', ['Gym projects'], 1282000], ['Equipment', ['Equipment sales'], 804600], ['Gym', ['Memberships', 'ClassPass'], 41000], ['Spa', ['Spa'], 14500], ['EveryWear', ['EveryWear'], 61400], ['Yoga studio', ['Yoga studio'], 3200]];
const RUNNING = [['Rent', 420000], ['Power and water', 96400], ['Ads', 42000], ['Repairs', 23600], ['Internet and software', 18900], ['Accountant', 15000], ['Insurance', 11500]];
const BANK = 2940000;
const CASHFLOW = [[610000, 1048000], [620000, 530000], [1210000, 395000], [340000, 716000], [480000, 380000], [905000, 1105000], [760000, 455000], [430000, 690000]];   // next 8 weeks: in, out. Weeks 1 and 6 hold payday, weeks 2 and 6 the rent
const BILLS = [['Spa supplies', 'Oil and towels', 8300, -2, 'oil'], ['Rubber floor supplier', 'Hotel gym, Phuket', 386000, 2], ['Electricity', 'Meter bill', 71200, 4], ['Internet and software', 'Monthly', 18900, 6], ['Accountant', 'Monthly', 15000, 7], ['Landlord', 'Rent', 420000, 8], ['Sportswear factory', 'Mint restock', 64500, 11]];
const TAXES = [['Tax held back from pay', 15], ['Social security', 15], ['VAT return', 15]];   // day of the month
const TILL = [['QR transfer', 41300], ['Card', 28600], ['Cash', 12400]];

// Gym and upkeep
const FILL = [['Early', [81, 74, 83, 70, 88, 92, 64]], ['Morning', [52, 48, 55, 46, 58, 86, 79]], ['Noon', [77, 71, 80, 69, 62, 58, 41]], ['Evening', [94, 91, 96, 89, 72, 38, 30]], ['Late', [71, 66, 74, 61, 40, 22, 18]]];   // % full, Monday to Sunday
const UPKEEP = [['Air con filters', 'Gym floor, monthly', -1, 'filters'], ['Rig bolts', 'Weekly check', 0], ['Ice bath water test', 'Every day', 0], ['Rower chains', 'Oil, every 2 weeks', 2], ['Pest control', 'Monthly', 6], ['Treadmill belts', 'Monthly', 9], ['Sauna heater', 'Service, every 3 months', 14], ['Fire extinguishers', 'Yearly check', 22]];
const OPENING = [['Doors, lights and air con', 'Gift, 6:30 am', 1], ['Floor walk', 'Ben, 6:45 am', 1], ['Ice bath temperature', 'Dao, 9:30 am'], ['Count the till', 'Ploy, 8:30 pm'], ['Lock up and alarm', 'Ploy, 9:00 pm']];
const CLEANING = [['Showers and toilets', '7:00 am', 1], ['Mats and yoga props', '10:00 am'], ['Spa rooms and linen', '1:00 pm'], ['Gym floor mop', '3:00 pm'], ['Showers, second round', '8:00 pm']];
const POWER = [['Jul', 78400], ['Aug', 81200], ['Sep', 74900], ['Oct', 73100], ['Nov', 68800], ['Dec', 71200]];
const SAFETY = [['Rolled ankle, HYROX', 'Called the next day', -12, 'Closed'], ['Slip near the showers', 'New mat ordered', -5, 'Open'], ['First aid box', 'Refilled', -9, 'Closed']];

// Members
const GROWTH = [['Aug', 19, 14], ['Sep', 22, 17], ['Oct', 26, 13], ['Nov', 24, 15], ['Dec', 21, 11]];   // joined, left
const TRIALS = [['Came for a trial', 46], ['Came back', 28], ['Joined', 17]];
const RENEWALS = [['Korn S.', 'All access, yearly', 3], ['Julia R.', 'Open gym, yearly', 5], ['Beam T.', 'All access, yearly', 9], ['David L.', 'All access, 6 months', 12]];
const PT = [['Mint A.', 'with Ben', 1], ['Oliver H.', 'with Art', 2], ['Praew N.', 'with Mai', 4], ['Sam W.', 'with Ben', 7]];
const REQUESTS = [['Class times', 14], ['Prices', 11], ['Spa bookings', 9], ['Freeze or change a plan', 6], ['Lost property', 3]];
const ADS = [['Instagram', 21000, 24], ['Google', 13000, 15], ['Facebook', 8000, 7]];   // spend, trials
const SUPPLIES = [['Massage oil', 3, 6], ['Towels', 46, 60], ['Tiger balm', 9, 8], ['Bath salts', 12, 10]];   // in stock, wanted

// Projects and stock. BUDGETS: cost budget, spent so far, likely total
const BUDGETS = { school: [2050000, 1720000, 2010000], hotel: [1180000, 655000, 1165000], camp: [870000, 842000, 905000], condo: [690000, 0, 690000], home: [178000, 171000, 174000] };
const QUOTES = [['Office gym, Sathorn', 740000, 'Sent 9 days ago'], ['Boxing studio, Phra Khanong', 460000, 'Sent 3 days ago'], ['Villa gym, Hua Hin', 320000, 'Being priced'], ['School, Nonthaburi', 2200000, 'First call done']];
const SHIPMENTS = [['Hotel gym kit', 'At the port, one container', 2], ['Rubber floor, 300 sqm', 'On the truck', 1], ['Bumper plates, 6 pallets', 'At sea', 13], ['Mint restock, 400 pieces', 'At the factory', 18]];
const INSTALLS = [['Camp, Chiang Mai', 'Chai, Wit and 2 helpers, starts', 1], ['School, Bang Na', 'Outside crew of 4, finishes', 3], ['Hotel, Phuket', 'Chai and Wit, starts', 11]];
const AFTERCARE = [['School, Rangsit', 'Cable machine, warranty claim', 2], ['Condo gym, Asok', 'Yearly service', 12], ['Hotel, Pattaya', 'Bolt check', 26]];
const EQSTOCK = [['Bumper plates 10 kg', 22, 14], ['Olympic bars', 31, 6], ['Kettlebells 16 kg', 18, 7], ['Squat racks', 9, 2], ['Jump boxes', 40, 5]];   // in stock, sold a week
const SIZES = [['Mint V Bra', [14, 3, 11, 8]], ['Butt Huggers', [5, 19, 16, 9]], ['Black tee', [22, 27, 4, 13]], ['Training shorts', [12, 24, 21, 15]]];   // S, M, L, XL
const PURCHASE = [['Bumper plates', 'Plate factory', 412000, 13], ['Mint restock', 'Sportswear factory', 64500, 18], ['Barbells, 40', 'Bar maker', 236000, 31]];

// Paperwork: what, kind, days until it runs out
const PAPERS = [['Fire inspection', 'Building', 18], ['Public liability insurance', 'Insurance', 27], ['Music licence', 'Licence', 55], ['Spa licence', 'Licence', 96], ['ClassPass agreement', 'Contract', 131], ['Car and van insurance', 'Insurance', 160], ['Building lease', 'Contract', 410]];


/* ---------- what is behind the numbers: the details that open when one is pressed ----------
   Each list follows the order of the list it explains, and amounts add up to the number they explain. */
const BILLITEMS = {
  'Spa supplies': [['Massage oil, 12 bottles', 5400], ['Towels, 20', 2900]],
  'Rubber floor supplier': [['Rubber floor, 300 sqm', 342000], ['Delivery to Phuket', 44000]],
  Electricity: [['Gym air con', 38400], ['Lights and machines', 14900], ['Spa and sauna', 11300], ['Yoga studio', 6600]],
  'Internet and software': [['Member app hosting', 6900], ['Accounts', 3200], ['Staff rota', 2900], ['Internet', 2400], ['Everything else', 3500]],
  Accountant: [['Monthly books', 12000], ['Payroll forms', 3000]],
  Landlord: [['Rent', 400000], ['Service charge', 20000]],
  'Sportswear factory': [['400 pieces', 58000], ['Labels and bags', 6500]]
};
const COSTITEMS = {
  'Power and water': [['Electricity', 71200], ['Water', 14700], ['Gas', 10500]],
  Repairs: [['Air con', 9800], ['Shower pump', 7600], ['Rower parts', 6200]],
  Insurance: [['Public liability', 7000], ['Car and van', 4500]]
};
const TILLFOR = [['Memberships', 45], ['Spa', 28], ['Drop-ins', 17], ['Drinks and clothing', 10]];   // what the front desk sells, as shares
const JOBS = [[30, 40, 'Somsak'], [7, 20, 'Ben'], [1, 10, 'Dao'], [14, 15, 'Somsak'], [30, 60, 'Outside company'], [30, 45, 'Somsak'], [90, 90, 'Outside company'], [365, 30, 'Outside company']];   // days between, minutes, who
const REPAIRMORE = [[2, 3200, 'New chain and a clean'], [1, 1500, 'Post welded back on'], [9, 4800, 'Full service']];   // days ago, likely cost, what it needs
const SAFETYMORE = [['Ben', 'Landed badly on a box jump'], ['Gift', 'Wet floor by the door'], ['Ploy', 'Plasters and ice packs ran low']];
const RENEWMORE = [['January 2025', 14, 54000], ['December 2024', 9, 36000], ['January 2024', 18, 54000], ['July 2026', 6, 27000]];   // member since, visits, worth
const ASKS = [['Is there a class on Sunday evening?', 'What time does yoga start?'], ['How much is a month?', 'Can I pay by the day?'], ['Is Dao free on Saturday?', 'How long is the ice bath?'], ['Can I stop for a month?', 'Can I move to All access?'], ['Did you find a black bottle?', 'I left my wraps']];
const SPASOLD = [[[66, 1400]], [[56, 900], [6, 700, ', short']], [[67, 600]]];   // how many, at what price
const SUPPLYUSE = [2, 23, 3, 4];   // used in a week
const SHIPMORE = [
  ['Hotel gym, Phuket', 'project:hotel', 'Factory in Qingdao', [['Dumbbells to 40 kg', '2 sets'], ['Cardio machines', 8], ['Wall rack', 1], ['Mirrors', 12]]],
  ['Hotel gym, Phuket', 'project:hotel', 'Rubber floor supplier', [['Rubber tiles', '300 sqm'], ['Glue', '12 tubs']]],
  ['Stock to sell', 'board:eqstock', 'Plate factory', [['Bumper plates 10 kg', '2 pallets'], ['Bumper plates 15 kg', '2 pallets'], ['Bumper plates 20 kg', '2 pallets']]],
  ['EveryWear', 'board:sizes', 'Sportswear factory', [['Mint V Bra', 160], ['Butt Huggers', 140], ['Training shorts', 100]]]
];
const AFTERMORE = [[['Problem', 'Cable frays at the pulley'], ['Costs the customer', 'Nothing, under warranty'], ['Going', 'Wit']], [['Covers', 'All 14 machines'], ['Price', '฿18,000'], ['Going', 'Chai']], [['Covers', 'Rig and wall racks'], ['Price', 'Included'], ['Going', 'Wit']]];
const ORDERITEMS = [[['10 kg plates', 168000], ['15 kg plates', 122000], ['20 kg plates', 122000]], [['400 pieces', 58000], ['Labels and bags', 6500]], [['20 kg bars, 24', 151200], ['15 kg bars, 16', 84800]]];
const PAPERWITH = ['Building inspector', 'Insurance company', 'Music rights office', 'District office', 'ClassPass', 'Insurance company', 'Landlord'];
const GEAR = [
  [['Half racks', 41], ['Rigs', 38], ['Benches', 21]], [['Bumper plates', 52], ['Olympic bars', 34], ['Collars and storage', 14]], [['Dumbbells', 61], ['Kettlebells', 39]],
  [['Rowers', 45], ['Bikes', 33], ['Ski machines', 22]], [['Jump boxes', 38], ['Turf', 36], ['Sleds', 26]]
];   // what sold, as shares
