// Everything Ryan may want to change without touching the page itself.
const OFFER = {
  slogan: 'A little bird told me how business is doing.', // also in the link preview, in index.html
  trial: 'one month',                    // the flow in index.html also says "free month" and "two weeks"
  contact: 'https://ryrydev.com/#ryan',  // where "Write to Ryan" goes
};

// Sample businesses. Each view: [person, [figure, label, source] x3, [job, source] x3]
const SAMPLES = {
  Gym: [
    ['Owner', [['$11,120', 'Sales yesterday', 'Payments'], ['$7,620', 'Left after coaches', 'Accounts'], ['+7%', 'On last week', 'Payments']], [['6 card payments failed', 'Payments'], ['Eastside is 64% full, the lowest', 'Bookings'], ['Rent is due Friday', 'Accounts']]],
    ['Manager', [['41', 'Classes today', 'Bookings'], ['77%', 'Places filled', 'Bookings'], ['2', 'Without a coach', 'Rota']], [['6:00 pm HIIT has no coach', 'Rota'], ['7:30 pm Yoga has no coach', 'Rota'], ['Rower 4 needs a repair', 'Upkeep']]],
    ['Front desk', [['33', 'New messages', 'Messages'], ['9', 'Trials today', 'Bookings'], ['4', 'New members', 'Payments']], [['5 people asked about a trial', 'Messages'], ['Call Leo about his card', 'Payments'], ['Towels are running low', 'Stock']]],
  ],
  Clinic: [
    ['Owner', [['$28,570', 'Billed yesterday', 'Payments'], ['$16,090', 'Left after staff', 'Accounts'], ['+4%', 'On last week', 'Payments']], [['5 bills are unpaid', 'Payments'], ['Oakfield has empty chairs', 'Bookings'], ['Lab invoice is due Monday', 'Accounts']]],
    ['Manager', [['111', 'Visits today', 'Bookings'], ['83%', 'Chair time filled', 'Bookings'], ['1', 'Shift to cover', 'Rota']], [['No hygienist from 1:00 pm', 'Rota'], ['Service the steriliser', 'Upkeep'], ['Gloves are running low', 'Stock']]],
    ['Reception', [['32', 'New messages', 'Messages'], ['6', 'To confirm', 'Bookings'], ['3', 'New patients', 'Records']], [['4 people want to move a visit', 'Messages'], ['Call Helen about her bill', 'Payments'], ['3 visits aren’t confirmed', 'Bookings']]],
  ],
  Restaurant: [
    ['Owner', [['$26,190', 'Sales yesterday', 'Till'], ['$18,250', 'Left after staff', 'Accounts'], ['+3%', 'On last week', 'Till']], [['Station Road was half full', 'Bookings'], ['Fish costs are up 12%', 'Accounts'], ['2 event deposits are unpaid', 'Payments']]],
    ['Manager', [['558', 'Covers booked', 'Bookings'], ['44', 'Staff on today', 'Rota'], ['1', 'Shift to cover', 'Rota']], [['No host for the evening', 'Rota'], ['Party of 14 at 7:00 pm', 'Bookings'], ['Dishwasher repair at 3:00 pm', 'Upkeep']]],
    ['Kitchen', [['14', 'Items to prep', 'Stock'], ['3', 'Running low', 'Stock'], ['2', 'Deliveries today', 'Orders']], [['Order salmon before noon', 'Stock'], ['Table of 6 has a nut allergy', 'Bookings'], ['Check the late veg order', 'Orders']]],
  ],
  'Home services': [
    ['Owner', [['$9,480', 'Invoiced yesterday', 'Accounts'], ['$14,200', 'Still to collect', 'Accounts'], ['+5%', 'On last week', 'Accounts']], [['3 invoices are over 30 days', 'Accounts'], ['The Hill job is over budget', 'Jobs'], ['Van insurance is due', 'Accounts']]],
    ['Office', [['18', 'Jobs today', 'Calendar'], ['27', 'New messages', 'Messages'], ['5', 'Quotes to send', 'Jobs']], [['2 jobs have nobody on them', 'Calendar'], ['Follow up 4 open quotes', 'Jobs'], ['Mrs Cole asked to move', 'Messages']]],
    ['Crew lead', [['6', 'Your jobs today', 'Calendar'], ['8:00', 'First start', 'Calendar'], ['2', 'Parts to pick up', 'Stock']], [['Pick up the boiler valve', 'Stock'], ['Photos needed for Elm Road', 'Jobs'], ['Van 2 is due a service', 'Upkeep']]],
  ],
};

const ASKS = [
  ['How much did we take, and how much is left after costs?', 'Payments, accounts'],
  ['Are we ahead of last month, and on course for our goal?', 'Payments, accounts'],
  ['Who hasn’t paid us?', 'Payments, invoices'],
  ['Is every shift covered this week?', 'Staff rota, calendar'],
  ['How full are we, and where are the gaps?', 'Bookings'],
  ['Which customers are waiting for a reply?', 'Messages, email'],
  ['What’s running out, and what’s broken?', 'Stock and upkeep lists'],
  ['What does the accountant need from me?', 'Accounts, payroll'],
];
