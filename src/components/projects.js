// Every project on the menu, in menu order. The number a visitor orders by is
// its position in this file, so add new projects at the end of a section.
// Links are relative so they work at ryrydev.com and under a subfolder.

const specials = [
  { href: './nightdesk/', img: 'nightdesk', name: 'Nightdesk', desc: 'One inbox for every customer chat, with an AI assistant that answers after hours.' },
  { href: './donut-city/', img: 'donut-city', name: 'Donut City', desc: 'Website concept for a Seal Beach donut shop.' },
  { href: 'https://pulseclass-enyn.onrender.com/about', img: 'pulse-about', name: 'PulseClass', desc: 'Live heart rates for a whole gym class on one screen. Can take a minute to open.' },
  { href: './client-demo/', img: 'client-demo', name: 'Connected dashboard', desc: 'Sales, bookings and messages from six systems in one place. Sample data.' },
  { href: './killer-tacos/', img: 'killer-tacos', name: 'Killer Tacos', desc: 'Website concept for a taco caterer.' },
  { href: './wolf-acupuncture/', img: 'wolf-acupuncture', name: 'Wolf Acupuncture', desc: 'Redesign concept for a Portland clinic.' },
];

const apps = [
  { href: './kitchen/', img: 'kitchen', name: 'My Kitchen', desc: 'Tracks what is in the fridge, scans barcodes and suggests dinner.' },
  { href: './kitchenfandb/', img: 'kitchenfandb', name: 'Cafe F&B', desc: 'Menu, stock, prep and supplier orders for a cafe.' },
  { href: './gyms/', img: 'gyms', name: 'Gym automation', desc: 'Tools that take busy work off gym staff.' },
  { href: './sleep-apnea/', img: 'sleep-apnea', name: 'ApneaCheck', desc: 'Records a night of snoring and scores your risk of sleep apnea. A screening tool, not a diagnosis.' },
];

const phoneApps = [
  { href: './reelcap/', img: 'reelcap', name: 'ReelCap', desc: 'Puts time limits on reels apps. iPhone, not in the App Store yet.' },
  { href: 'https://github.com/triplettrj/claut', img: 'claut', end: true, name: 'Claut', desc: 'Claude on your Apple Watch and iPhone. The code is free on GitHub.' },
  { href: './nightnoises/', img: 'night-noises', icon: true, name: 'Night Noises', desc: 'Records snores, farts and sleep talk, then works out why. Try a night here. iPhone, in private testing.' },
];

const food = [
  { href: './hungry-boy-thai-cafe/', img: 'hungry-boy-thai-cafe', name: 'Hungry Boy Thai Cafe', desc: 'Casual Thai restaurant' },
  { href: './luckys-thai-pantry/', img: 'luckys-thai-pantry', name: 'Lucky’s Thai Pantry', desc: 'Dine-in, takeout and catering' },
  { href: './thai-garden-market/', img: 'thai-garden-market', name: 'Thai Garden Market', desc: 'Thai grocery store' },
];

const spas = [
  { href: './jasmine-thai-spa/', img: 'jasmine-thai-spa', name: 'Jasmine Thai Spa', desc: 'Thai massage and wellness' },
  { href: './sara-thai-spa/', img: 'sara-thai-spa', name: 'Sara Thai Spa', desc: 'High-end day spa' },
  { href: './demo/', img: 'demo', name: 'Jasmine, second version', desc: 'The same spa, a calmer style' },
];

const trades = [
  { href: './chais-auto-care/', img: 'chais-auto-care', name: 'Chai’s Auto Care', desc: 'Auto repair' },
  { href: './24seven-hvac/', img: '24seven-hvac', name: '24Seven Heating & Cooling', desc: 'Emergency AC repair' },
  { href: './apex-hvac/', img: 'apex-hvac', name: 'Apex Heating and Air', desc: 'Heating and cooling' },
  { href: './oc-pro-plumbers/', img: 'oc-pro-plumbers', name: 'OC Pro Plumbers', desc: 'Emergency plumbing' },
  { href: './billby-plumbing/', img: 'billby-plumbing', name: 'Billby Plumbing', desc: 'Emergency plumbing' },
  { href: './jl-plumbing/', img: 'jl-plumbing', name: 'J&L Plumbing Services', desc: 'Homes and businesses' },
];

let next = 1;
const number = list => list.map(item => ({ ...item, no: next++ }));

export const SPECIALS = number(specials);
export const APPS = number(apps);
export const PHONE_APPS = number(phoneApps);
export const FOOD = number(food);
export const SPAS = number(spas);
export const TRADES = number(trades);
export const ALL = [...SPECIALS, ...APPS, ...PHONE_APPS, ...FOOD, ...SPAS, ...TRADES];
