// Everything Ryan may want to change without touching the page itself.
const OFFER = {
  slogan: 'A little bird told me how business is doing.', // also in the link preview, in index.html
  trial: 'one month',                    // the flow in index.html also says "free month" and "two weeks"
  email: 'triplettrj@gmail.com',         // where "Write to Ryan" and a visitor's list go; Ryan chose this address for the site
  line: 'ryrytriplett',                 // Ryan's LINE ID, for the "Chat on LINE" buttons. Empty hides them
  sendTo: text => `mailto:${OFFER.email}?subject=${encodeURIComponent('MorningBird: what my business uses')}&body=${encodeURIComponent(text)}`,      // what "Send my list" opens, given the message. null hides the button
};
/* The systems to tap under "Pick what you use" */
const PICKS = ['POS', 'Booking', 'Accounting', 'Scheduling', 'Payroll', 'Maintenance', 'Stock', 'Shopee', 'Lazada'];


// Sample businesses. Each view: [person, [figure, label, source] x3, [job, source] x3]
const SAMPLES = {
  Gym: [
    ['Owner', [['$11,120', 'Sales yesterday', 'POS'], ['$7,620', 'Left after coaches', 'Accounting'], ['+7%', 'On last week', 'POS']], [['6 card payments failed', 'POS'], ['Eastside is 64% full, the lowest', 'Booking'], ['Rent is due Friday', 'Accounting']]],
    ['Manager', [['41', 'Classes today', 'Booking'], ['77%', 'Places filled', 'Booking'], ['2', 'Without a coach', 'Schedule']], [['6:00 pm HIIT has no coach', 'Schedule'], ['7:30 pm Yoga has no coach', 'Schedule'], ['Rower 4 needs a repair', 'Maintenance']]],
    ['Front desk', [['9', 'Trials booked today', 'Booking'], ['18', 'Orders to pack', 'Shopee, Lazada'], ['4', 'New members', 'POS']], [['Pack 4 orders before noon', 'Shopee'], ['Call Leo about his card', 'POS'], ['Towels are running low', 'Stock']]],
  ],
  Clinic: [
    ['Owner', [['$28,570', 'Billed yesterday', 'POS'], ['$16,090', 'Left after staff', 'Accounting'], ['+4%', 'On last week', 'POS']], [['5 bills are unpaid', 'POS'], ['Oakfield has empty chairs', 'Booking'], ['Lab invoice is due Monday', 'Accounting']]],
    ['Manager', [['111', 'Visits today', 'Booking'], ['83%', 'Chair time filled', 'Booking'], ['1', 'Shift to cover', 'Schedule']], [['No hygienist from 1:00 pm', 'Schedule'], ['Service the steriliser', 'Maintenance'], ['Gloves are running low', 'Stock']]],
    ['Reception', [['7', 'New bookings', 'Booking'], ['6', 'Visits to confirm', 'Booking'], ['3', 'New patients', 'Records']], [['Chair 3 is out until noon', 'Maintenance'], ['Call Helen about her bill', 'POS'], ['3 visits aren’t confirmed', 'Booking']]],
  ],
  Restaurant: [
    ['Owner', [['$26,190', 'Sales yesterday', 'POS'], ['$18,250', 'Left after staff', 'Accounting'], ['+3%', 'On last week', 'POS']], [['Station Road was half full', 'Booking'], ['Fish costs are up 12%', 'Accounting'], ['2 event deposits are unpaid', 'POS']]],
    ['Manager', [['558', 'Covers booked', 'Booking'], ['44', 'Staff on today', 'Schedule'], ['1', 'Shift to cover', 'Schedule']], [['No host for the evening', 'Schedule'], ['Party of 14 at 7:00 pm', 'Booking'], ['Dishwasher repair at 3:00 pm', 'Maintenance']]],
    ['Kitchen', [['14', 'Items to prep', 'Stock'], ['3', 'Running low', 'Stock'], ['2', 'Deliveries today', 'Orders']], [['Order salmon before noon', 'Stock'], ['Table of 6 has a nut allergy', 'Booking'], ['Check the late veg order', 'Orders']]],
  ],
  'Home services': [
    ['Owner', [['$9,480', 'Invoiced yesterday', 'Accounting'], ['$14,200', 'Still to collect', 'Accounting'], ['+5%', 'On last week', 'Accounting']], [['3 invoices are over 30 days', 'Accounting'], ['The Hill job is over budget', 'Jobs'], ['Van insurance is due', 'Accounting']]],
    ['Office', [['18', 'Jobs today', 'Calendar'], ['4', 'Jobs added yesterday', 'Jobs'], ['5', 'Quotes to send', 'Jobs']], [['2 jobs have nobody on them', 'Calendar'], ['Follow up 4 open quotes', 'Jobs'], ['1 overtime claim to approve', 'Payroll']]],
    ['Crew lead', [['6', 'Your jobs today', 'Calendar'], ['8:00', 'First start', 'Calendar'], ['2', 'Parts to pick up', 'Stock']], [['Pick up the boiler valve', 'Stock'], ['Photos needed for Elm Road', 'Jobs'], ['Van 2 is due a service', 'Maintenance']]],
  ],
};

// "How it connects": [system, what it does with the news], in the order it travels
const EVENTS = {
  'An online order': [['Shopee', 'Two shaker bottles sold'], ['Stock', '24 bottles become 22'], ['Accounting', '$36 added to income'], ['Your page', 'One more order to pack']],
  'A new booking': [['Booking', 'Ana takes a place at 7:30 am'], ['POS', '$18 paid at the front desk'], ['Accounting', '$18 added to income'], ['Your page', 'The class is 19 of 20 full']],
  'Something breaks': [['Maintenance', 'Rower 4 is logged as broken'], ['Booking', 'Its place is blocked until Friday'], ['Accounting', '$120 repair bill added'], ['Your page', 'One repair open, due Friday']],
  'A shift swap': [['Schedule', 'Mia takes the 6:00 pm class from Sam'], ['Booking', 'The class now shows Mia'], ['Payroll', 'One hour moves from Sam to Mia'], ['Your page', 'Every class has a coach']],
};

const ASKS = [
  ['How much did we take, and how much is left after costs?', 'POS, accounting'],
  ['Are we ahead of last month, and on course for our goal?', 'POS, accounting'],
  ['Who hasn’t paid us?', 'POS, accounting'],
  ['Is every shift covered, and what will pay cost?', 'Schedule, payroll'],
  ['How full are we, and where are the gaps?', 'Booking'],
  ['What was added since yesterday?', 'Every system'],
  ['What sold online, and what still has to be sent?', 'Shopee, Lazada'],
  ['What’s broken, and when will it be fixed?', 'Maintenance'],
  ['What does the accountant need from me?', 'Accounting, payroll'],
];
