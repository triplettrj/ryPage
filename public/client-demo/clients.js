// Demo data, one block per kind of client. Change words and numbers here; totals, charts and to-dos are worked out from it.
// places: [name, sessions, booked, spots, sales, chats A, chats B, shifts, staff pay]
// gaps: [place, shift with nobody on it]   fails: [place, person, amount]
// copies use {name} {first} {phone} {email} {plan} {price} {place} {day} {paid}: that is also how a detail is traced to its source.
const CLIENTS = {
  gyms: {
    tab: 'Gyms', one: 'gym', many: 'gyms', person: 'member',
    src: [['Booking app', 'ui-calendar', 'bookings'], ['Stripe', 'stripe', 'payments', 312], ['Instagram', 'instagram', 'new chats'], ['WhatsApp', 'whatsapp', 'new chats'], ['Google Sheets', 'google-sheets', 'coach shifts'], ['QuickBooks', 'quickbooks', 'pay lines']],
    words: { ses: 'Classes', booked: 'Booked', fill: 'Class fill', fail: 'Failed cards', shifts: 'Coach shifts', open: 'No coach', cost: 'Coach pay', left: 'Left after coaches' },
    places: [['Harbor', 12, 194, 240, 3480, 5, 4, 9, 1020], ['Eastside', 10, 128, 200, 2140, 3, 6, 8, 910], ['Northgate', 11, 167, 220, 2890, 4, 2, 8, 880], ['Riverside', 8, 139, 160, 2610, 6, 3, 6, 690]],
    gaps: [[1, '6:00 pm HIIT'], [3, '7:30 pm Yoga']], gapText: ['shift has no coach', 'shifts have no coach'], gapBtn: 'Text 5 free coaches', gapDone: 'Coaches texted',
    fails: [[0, 'Leo M.', 149], [0, 'Priya S.', 99], [1, 'Tom W.', 149], [1, 'Bea R.', 59], [1, 'Omar K.', 99], [2, 'Nina F.', 149]], failText: ['card payment failed', 'card payments failed'],
    lowBtn: 'Invite recent members', lowDone: 'Invites sent',
    types: ['HIIT', 'Strength', 'Yoga', 'Spin', 'Boxing'], sales: [['Memberships', .58], ['Personal training', .24], ['Drop-ins', .12], ['Shop', .06]], topics: ['Trial class', 'Prices', 'Timetable', 'Cancelling'],
    add: {
      title: 'Add a member once and every system has them', plan: 'Membership', plans: { 'Unlimited': 149, '8 classes a month': 99, 'Open gym': 59 }, per: ' a month', place: 'Home gym', start: 'Starts', name: 'Dana Ortiz', email: 'dana@example.com',
      copies: [
        ['Stripe', 'stripe', 'Billing', [['Customer', '{name}'], ['Charge', '{price}'], ['First charge', '{day}'], ['Payment status', '{paid}']]],
        ['Door access', 'ui-key-square', 'Entry pass', [['Pass for', '{name}'], ['Sent to', '{phone}'], ['Opens', '{place}'], ['Works from', '{day}']]],
        ['WhatsApp', 'whatsapp', 'Welcome', [['To', '{phone}'], ['Message', 'Hi {first}, welcome to {place}. Your pass works from {day}.']]],
        ['Google Sheets', 'google-sheets', 'Member list', [['Name', '{name}'], ['Phone', '{phone}'], ['Email', '{email}'], ['Plan', '{plan}'], ['Gym', '{place}']]],
        ['QuickBooks', 'quickbooks', 'Accounts', [['Customer', '{name}'], ['Income', '{price}'], ['Location', '{place}'], ['Payment status', '{paid}']]]]
    }
  },
  dental: {
    tab: 'Dental clinics', one: 'clinic', many: 'clinics', person: 'patient',
    src: [['Patient records', 'ui-calendar', 'visits'], ['Stripe', 'stripe', 'payments', 94], ['Gmail', 'gmail', 'new emails'], ['WhatsApp', 'whatsapp', 'new chats'], ['Google Sheets', 'google-sheets', 'staff shifts'], ['QuickBooks', 'quickbooks', 'pay lines']],
    words: { ses: 'Chairs', booked: 'Visits', fill: 'Chair time filled', fail: 'Unpaid bills', shifts: 'Staff shifts', open: 'No cover', cost: 'Staff pay', left: 'Left after staff' },
    places: [['Elm Street', 5, 38, 44, 9850, 6, 5, 9, 4120], ['Oakfield', 4, 24, 36, 6240, 4, 3, 7, 3300], ['Lakeside', 6, 49, 54, 12480, 8, 6, 11, 5060]],
    gaps: [[1, 'Hygienist, 1:00 to 5:00 pm']], gapText: ['shift has no cover', 'shifts have no cover'], gapBtn: 'Text 3 cover hygienists', gapDone: 'Cover staff texted',
    fails: [[0, 'Ruth A.', 180], [0, 'Marco D.', 95], [1, 'Helen P.', 240], [2, 'Sam J.', 120], [2, 'Ivy L.', 95]], failText: ['bill is unpaid', 'bills are unpaid'],
    lowBtn: 'Text the waiting list', lowDone: 'Waiting list texted',
    types: ['Check-up', 'Hygiene', 'Fillings', 'Whitening', 'Emergency'], sales: [['Treatment', .61], ['Hygiene', .2], ['Whitening', .12], ['Care plans', .07]], topics: ['Book a visit', 'Move a visit', 'Prices', 'Insurance'],
    add: {
      title: 'Add a patient once and every system has them', plan: 'Care plan', plans: { 'Family plan': 79, 'Adult plan': 39, 'Child plan': 19 }, per: ' a month', place: 'Clinic', start: 'First visit', name: 'Ellen Brooks', email: 'ellen@example.com',
      copies: [
        ['Stripe', 'stripe', 'Billing', [['Customer', '{name}'], ['Charge', '{price}'], ['First charge', '{day}'], ['Payment status', '{paid}']]],
        ['Google Calendar', 'google-calendar', 'First visit', [['Visit for', '{name}'], ['Date', '{day}'], ['Where', '{place}'], ['Call', '{phone}']]],
        ['WhatsApp', 'whatsapp', 'Reminder', [['To', '{phone}'], ['Message', 'Hi {first}, your first visit at {place} is on {day}.']]],
        ['Google Sheets', 'google-sheets', 'Recall list', [['Name', '{name}'], ['Phone', '{phone}'], ['Email', '{email}'], ['Plan', '{plan}'], ['Clinic', '{place}']]],
        ['QuickBooks', 'quickbooks', 'Accounts', [['Customer', '{name}'], ['Income', '{price}'], ['Location', '{place}'], ['Payment status', '{paid}']]]]
    }
  },
  restaurants: {
    tab: 'Restaurants', one: 'restaurant', many: 'restaurants', person: 'event booking',
    src: [['Reservations app', 'ui-calendar', 'covers'], ['Square', 'square', 'payments', 241], ['Instagram', 'instagram', 'new chats'], ['WhatsApp', 'whatsapp', 'new chats'], ['Google Sheets', 'google-sheets', 'staff shifts'], ['Xero', 'xero', 'pay lines']],
    words: { ses: 'Tables', booked: 'Covers', fill: 'Seats filled', fail: 'Unpaid deposits', shifts: 'Staff shifts', open: 'No cover', cost: 'Staff pay', left: 'Left after staff' },
    places: [['Dockside', 24, 186, 230, 8940, 9, 6, 14, 2480], ['Old Town', 18, 141, 176, 6720, 7, 5, 11, 2010], ['Station Road', 20, 98, 190, 4380, 4, 3, 10, 1760], ['Garden', 16, 133, 150, 6150, 8, 7, 9, 1690]],
    gaps: [[0, 'Host, 5:00 pm'], [0, 'Line cook, 4:00 pm'], [3, 'Server, 6:00 pm']], gapText: ['shift has no cover', 'shifts have no cover'], gapBtn: 'Text 6 free staff', gapDone: 'Staff texted',
    fails: [[0, 'Grant party of 12', 240], [1, 'Lopez party of 8', 160], [3, 'Hill party of 10', 200], [3, 'Chen party of 9', 180]], failText: ['event deposit is unpaid', 'event deposits are unpaid'],
    lowBtn: 'Offer tables to regulars', lowDone: 'Offer sent',
    types: ['Lunch', 'Early dinner', 'Dinner', 'Late', 'Bar seats'], sales: [['Food', .64], ['Drinks', .27], ['Events', .06], ['Takeaway', .03]], topics: ['Book a table', 'Private events', 'Menu and allergies', 'Opening hours'],
    add: {
      title: 'Take an event booking once and every system has it', plan: 'Package', plans: { 'Set menu for 20': 900, 'Drinks and bites': 600, 'Private room': 350 }, per: '', place: 'Restaurant', start: 'Event date', name: 'Jordan Reyes', email: 'jordan@example.com',
      copies: [
        ['Square', 'square', 'Payment', [['Customer', '{name}'], ['Invoice', '{price}'], ['Taken on', '{day}'], ['Payment status', '{paid}']]],
        ['Google Calendar', 'google-calendar', 'Event diary', [['Event for', '{name}'], ['Date', '{day}'], ['Where', '{place}'], ['Package', '{plan}']]],
        ['WhatsApp', 'whatsapp', 'Confirmation', [['To', '{phone}'], ['Message', 'Hi {first}, your event at {place} is booked for {day}.']]],
        ['Google Sheets', 'google-sheets', 'Kitchen prep list', [['Name', '{name}'], ['Phone', '{phone}'], ['Package', '{plan}'], ['Date', '{day}'], ['Kitchen', '{place}']]],
        ['Xero', 'xero', 'Accounts', [['Customer', '{name}'], ['Income', '{price}'], ['Location', '{place}'], ['Payment status', '{paid}']]]]
    }
  },
  home: {
    tab: 'Home services', one: 'branch', many: 'branches', person: 'customer',
    src: [['HubSpot', 'hubspot', 'jobs'], ['Stripe', 'stripe', 'payments', 71], ['Gmail', 'gmail', 'new emails'], ['WhatsApp', 'whatsapp', 'new chats'], ['Google Calendar', 'google-calendar', 'crew shifts'], ['Xero', 'xero', 'pay lines']],
    words: { ses: 'Crews', booked: 'Jobs', fill: 'Job slots filled', fail: 'Overdue invoices', shifts: 'Crew shifts', open: 'No cleaner', cost: 'Crew pay', left: 'Left after crews' },
    places: [['North', 6, 22, 26, 7480, 5, 4, 12, 2940], ['Central', 8, 31, 34, 10650, 9, 7, 16, 4080], ['South', 5, 12, 21, 3960, 3, 2, 10, 2310]],
    gaps: [[0, 'Deep clean, 9:00 am'], [2, 'Move-out clean, 1:00 pm']], gapText: ['job has no cleaner', 'jobs have no cleaner'], gapBtn: 'Text 4 free cleaners', gapDone: 'Cleaners texted',
    fails: [[0, 'Parker home', 210], [1, 'Quinn home', 180], [1, 'Bell Street office', 640], [2, 'Shah home', 160]], failText: ['invoice is overdue', 'invoices are overdue'],
    lowBtn: 'Offer slots to past customers', lowDone: 'Offer sent',
    types: ['Regular clean', 'Deep clean', 'Office', 'Move-out', 'Windows'], sales: [['Regular cleans', .52], ['One-off jobs', .3], ['Offices', .13], ['Extras', .05]], topics: ['Get a quote', 'Book a job', 'Move a visit', 'Feedback'],
    add: {
      title: 'Add a customer once and every system has them', plan: 'Service', plans: { 'Weekly clean': 420, 'Every two weeks': 230, 'Monthly clean': 130 }, per: ' a month', place: 'Branch', start: 'First visit', name: 'Casey Lin', email: 'casey@example.com',
      copies: [
        ['Stripe', 'stripe', 'Billing', [['Customer', '{name}'], ['Charge', '{price}'], ['First charge', '{day}'], ['Payment status', '{paid}']]],
        ['Google Calendar', 'google-calendar', 'Crew schedule', [['Job for', '{name}'], ['First visit', '{day}'], ['Crew from', '{place}'], ['Service', '{plan}']]],
        ['WhatsApp', 'whatsapp', 'Confirmation', [['To', '{phone}'], ['Message', 'Hi {first}, our {place} crew will see you on {day}.']]],
        ['Google Sheets', 'google-sheets', 'Customer list', [['Name', '{name}'], ['Phone', '{phone}'], ['Email', '{email}'], ['Service', '{plan}'], ['Branch', '{place}']]],
        ['Xero', 'xero', 'Accounts', [['Customer', '{name}'], ['Income', '{price}'], ['Location', '{place}'], ['Payment status', '{paid}']]]]
    }
  }
};
