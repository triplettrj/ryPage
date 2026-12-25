// Demo data, one block per kind of client. Change words and numbers here; totals, charts and to-dos are worked out from it.
// src: [system, icon, what it counts, an example of the software, how many if it isn't in places]
// places: [name, sessions, booked, spots, sales, online orders, bills to pay, shifts, staff pay]
// gaps: [place, shift with nobody on it]   fails: [place, person, amount]   fixes: [place, repair, true if a date is booked]
// sesBy: how the sessions split up   bills: [who, amount, the place in feed that has exactly this bill]
// feed: [time, system, what was added, place, state, true if settled, where it went [[system, what changed]]]
//   systems in feed: book, pay, shop, rota, fix, acc, or any other name for one outside the six
// copies use {name} {first} {phone} {email} {plan} {price} {place} {day} {paid}: that is also how a detail is traced to its source.
const CLIENTS = {
  gyms: {
    tab: 'Gyms', one: 'gym', many: 'gyms', person: 'member',
    src: [['Booking', 'ui-calendar', 'bookings', 'Mindbody'], ['POS', 'ui-pos', 'payments', 'Loyverse', 312], ['Shopee and Lazada', 'ui-shop', 'online orders', ''], ['Payroll and shifts', 'ui-pay', 'coach shifts', 'HumanSoft'], ['Maintenance', 'ui-wrench', 'open repairs', 'UpKeep'], ['Accounting', 'ui-book', 'bills to pay', 'FlowAccount']],
    words: { ses: 'Classes', booked: 'Booked', fill: 'Class fill', fail: 'Failed cards', shifts: 'Coach shifts', open: 'No coach', cost: 'Coach pay', left: 'Left after coaches' },
    places: [['Harbor', 12, 194, 240, 3480, 5, 4, 9, 1020], ['Eastside', 10, 128, 200, 2140, 3, 6, 8, 910], ['Northgate', 11, 167, 220, 2890, 4, 2, 8, 880], ['Riverside', 8, 139, 160, 2610, 6, 3, 6, 690]],
    gaps: [[1, '6:00 pm HIIT'], [3, '7:30 pm Yoga']], gapText: ['shift has no coach', 'shifts have no coach'], gapBtn: 'Text 5 free coaches', gapDone: 'Coaches texted',
    fails: [[0, 'Leo M.', 149], [0, 'Priya S.', 99], [1, 'Tom W.', 149], [1, 'Bea R.', 59], [1, 'Omar K.', 99], [2, 'Nina F.', 149]], failText: ['card payment failed', 'card payments failed'],
    lowBtn: 'Invite recent members', lowDone: 'Invites sent',
    sesBy: [['HIIT', .28], ['Strength', .25], ['Yoga', .2], ['Spin', .15], ['Boxing', .12]],
    bills: [['Cleaning', 260, 2], ['Rent', 1900], ['Electricity', 410], ['Water', 90], ['Towels', 120], ['Equipment service', 180]],
    types: ['HIIT', 'Strength', 'Yoga', 'Spin', 'Boxing'], sales: [['Memberships', .58], ['Personal training', .24], ['Drop-ins', .12], ['Shop', .06]], orders: ['Clothing', 'Bottles', 'Supplements', 'Gift cards'],
    fixes: [[1, 'Rower 4, broken chain', false], [0, 'Shower 2, no hot water', true], [3, 'Air con service', true]],
    feed: [
      ['9:41 pm', 'shop', 'Order 2041, two shaker bottles', 0, 'To pack', false, [['Stock', '24 bottles become 22'], ['acc', '$36 added to income'], ['Dashboard', 'Online orders go up by one']]],
      ['7:15 pm', 'fix', 'Rower 4 has a broken chain', 1, 'Needs a date', false, [['book', 'Rower 4 is blocked, so classes take 1 fewer'], ['acc', '$120 set aside for the repair'], ['Dashboard', 'Listed under Needs you today']]],
      ['5:52 pm', 'rota', 'Mia takes Friday 7:00 am from Sam', 2, 'Approved', true, [['book', 'The class now shows Mia'], ['acc', 'One hour of pay moves from Sam to Mia'], ['Dashboard', 'No gap on Friday']]],
      ['4:20 pm', 'book', 'Ana Reyes booked Thursday Spin', 3, 'Paid', true, [['pay', '$18 taken for a drop-in'], ['acc', '$18 added to income'], ['Dashboard', 'Thursday Spin is 19 of 20 full']]],
      ['2:05 pm', 'pay', 'New membership, Kai Morgan, $149', 0, 'Paid', true, [['Door access', 'Entry pass sent'], ['acc', '$149 added to income'], ['Dashboard', 'Members go up by one']]],
      ['11:30 am', 'acc', 'Cleaning bill, $260', 2, 'To pay', false, [['Bank list', 'Due on the 30th'], ['Dashboard', 'Bills to pay go up by one']]]],
    add: {
      title: 'Add a member once and every system has them', plan: 'Membership', plans: { 'Unlimited': 149, '8 classes a month': 99, 'Open gym': 59 }, per: ' a month', place: 'Home gym', start: 'Starts', name: 'Dana Ortiz', email: 'dana@example.com',
      copies: [
        ['POS', 'ui-pos', 'Billing', [['Customer', '{name}'], ['Charge', '{price}'], ['First charge', '{day}'], ['Payment status', '{paid}']]],
        ['Door access', 'ui-key-square', 'Entry pass', [['Pass for', '{name}'], ['Sent to', '{phone}'], ['Opens', '{place}'], ['Works from', '{day}']]],
        ['Payroll and shifts', 'ui-pay', 'First session', [['Session with', '{name}'], ['Where', '{place}'], ['Date', '{day}']]],
        ['Member list', 'ui-list', 'Kept up to date', [['Name', '{name}'], ['Phone', '{phone}'], ['Email', '{email}'], ['Plan', '{plan}'], ['Gym', '{place}']]],
        ['Accounting', 'ui-book', 'Accounts', [['Customer', '{name}'], ['Income', '{price}'], ['Location', '{place}'], ['Payment status', '{paid}']]]]
    }
  },
  dental: {
    tab: 'Dental clinics', one: 'clinic', many: 'clinics', person: 'patient',
    src: [['Booking', 'ui-calendar', 'visits', 'Google Calendar'], ['POS', 'ui-pos', 'payments', 'Loyverse', 94], ['Shopee and Lazada', 'ui-shop', 'online orders', ''], ['Payroll and shifts', 'ui-pay', 'staff shifts', 'HumanSoft'], ['Maintenance', 'ui-wrench', 'open repairs', 'UpKeep'], ['Accounting', 'ui-book', 'bills to pay', 'PEAK']],
    words: { ses: 'Chairs', booked: 'Visits', fill: 'Chair time filled', fail: 'Unpaid bills', shifts: 'Staff shifts', open: 'No cover', cost: 'Staff pay', left: 'Left after staff' },
    places: [['Elm Street', 5, 38, 44, 9850, 6, 5, 9, 4120], ['Oakfield', 4, 24, 36, 6240, 4, 3, 7, 3300], ['Lakeside', 6, 49, 54, 12480, 8, 6, 11, 5060]],
    gaps: [[1, 'Hygienist, 1:00 to 5:00 pm']], gapText: ['shift has no cover', 'shifts have no cover'], gapBtn: 'Text 3 cover hygienists', gapDone: 'Cover staff texted',
    fails: [[0, 'Ruth A.', 180], [0, 'Marco D.', 95], [1, 'Helen P.', 240], [2, 'Sam J.', 120], [2, 'Ivy L.', 95]], failText: ['bill is unpaid', 'bills are unpaid'],
    lowBtn: 'Text the waiting list', lowDone: 'Waiting list texted',
    sesBy: [['Treatment', .6], ['Hygiene', .4]],
    bills: [['Lab', 1140, 2], ['Rent', 2600], ['Dental supplies', 720], ['Electricity', 380], ['Waste collection', 140], ['Cleaning', 260]],
    types: ['Check-up', 'Hygiene', 'Fillings', 'Whitening', 'Emergency'], sales: [['Treatment', .61], ['Hygiene', .2], ['Whitening', .12], ['Care plans', .07]], orders: ['Brushes', 'Whitening kits', 'Floss', 'Mouthguards'],
    fixes: [[1, 'Chair 3, light is out', false], [2, 'Steriliser service', true]],
    feed: [
      ['6:34 pm', 'book', 'New patient visit, Dev Patel', 0, 'Confirmed', true, [['rota', 'Dr Shaw has the 9:30 am slot'], ['Patient records', 'New file opened'], ['Dashboard', 'Tomorrow is one visit fuller']]],
      ['5:10 pm', 'fix', 'Chair 3 light is out', 1, 'Needs a date', false, [['book', 'Chair 3 is blocked until noon'], ['acc', '$90 set aside for the repair'], ['Dashboard', 'Listed under Needs you today']]],
      ['3:48 pm', 'pay', 'Whitening, Nora Blake, $320', 2, 'Paid', true, [['acc', '$320 added to income'], ['Stock', 'One whitening kit used'], ['Dashboard', 'Sales go up by $320']]],
      ['1:22 pm', 'shop', 'Order 518, two electric brushes', 0, 'To pack', false, [['Stock', '15 brushes become 13'], ['acc', '$96 added to income'], ['Dashboard', 'Online orders go up by one']]],
      ['12:05 pm', 'rota', 'Lee is off sick this afternoon', 1, 'Needs cover', false, [['book', '4 hygiene visits have nobody'], ['Dashboard', 'Listed under Needs you today']]],
      ['10:15 am', 'acc', 'Lab bill, $1,140', 2, 'To pay', false, [['Bank list', 'Due on Monday'], ['Dashboard', 'Bills to pay go up by one']]]],
    add: {
      title: 'Add a patient once and every system has them', plan: 'Care plan', plans: { 'Family plan': 79, 'Adult plan': 39, 'Child plan': 19 }, per: ' a month', place: 'Clinic', start: 'First visit', name: 'Ellen Brooks', email: 'ellen@example.com',
      copies: [
        ['POS', 'ui-pos', 'Billing', [['Customer', '{name}'], ['Charge', '{price}'], ['First charge', '{day}'], ['Payment status', '{paid}']]],
        ['Payroll and shifts', 'ui-pay', 'First visit', [['Visit for', '{name}'], ['Date', '{day}'], ['Where', '{place}'], ['Call', '{phone}']]],
        ['Stock', 'ui-shop', 'New patient kit', [['Kit for', '{name}'], ['Send to', '{place}'], ['Needed by', '{day}']]],
        ['Recall list', 'ui-list', 'Kept up to date', [['Name', '{name}'], ['Phone', '{phone}'], ['Email', '{email}'], ['Plan', '{plan}'], ['Clinic', '{place}']]],
        ['Accounting', 'ui-book', 'Accounts', [['Customer', '{name}'], ['Income', '{price}'], ['Location', '{place}'], ['Payment status', '{paid}']]]]
    }
  },
  restaurants: {
    tab: 'Restaurants', one: 'restaurant', many: 'restaurants', person: 'event booking',
    src: [['Booking', 'ui-calendar', 'covers', 'Google Calendar'], ['POS', 'ui-pos', 'payments', 'Wongnai POS', 241], ['Delivery apps', 'ui-shop', 'delivery orders', 'LINE MAN'], ['Payroll and shifts', 'ui-pay', 'staff shifts', 'HumanSoft'], ['Maintenance', 'ui-wrench', 'open repairs', 'UpKeep'], ['Accounting', 'ui-book', 'bills to pay', 'FlowAccount']],
    words: { ses: 'Tables', booked: 'Covers', fill: 'Seats filled', fail: 'Unpaid deposits', shifts: 'Staff shifts', open: 'No cover', cost: 'Staff pay', left: 'Left after staff' },
    places: [['Dockside', 24, 186, 230, 8940, 9, 6, 14, 2480], ['Old Town', 18, 141, 176, 6720, 7, 5, 11, 2010], ['Station Road', 20, 98, 190, 4380, 4, 3, 10, 1760], ['Garden', 16, 133, 150, 6150, 8, 7, 9, 1690]],
    gaps: [[0, 'Host, 5:00 pm'], [0, 'Line cook, 4:00 pm'], [3, 'Server, 6:00 pm']], gapText: ['shift has no cover', 'shifts have no cover'], gapBtn: 'Text 6 free staff', gapDone: 'Staff texted',
    fails: [[0, 'Grant party of 12', 240], [1, 'Lopez party of 8', 160], [3, 'Hill party of 10', 200], [3, 'Chen party of 9', 180]], failText: ['event deposit is unpaid', 'event deposits are unpaid'],
    lowBtn: 'Offer tables to regulars', lowDone: 'Offer sent',
    sesBy: [['For two', .45], ['For four', .4], ['For six or more', .15]],
    bills: [['Fish supplier', 860, 0], ['Vegetables', 340], ['Drinks supplier', 620], ['Rent', 3100], ['Electricity', 540], ['Gas', 210], ['Laundry', 130]],
    types: ['Lunch', 'Early dinner', 'Dinner', 'Late', 'Bar seats'], sales: [['Food', .64], ['Drinks', .27], ['Events', .06], ['Takeaway', .03]], orders: ['Set meals', 'Mains', 'Sides', 'Drinks'],
    fixes: [[1, 'Dishwasher, leaking', false], [0, 'Walk-in fridge seal', false], [2, 'Extractor clean', true]],
    feed: [
      ['9:55 pm', 'shop', 'Order 883, three set meals', 0, 'Delivered', true, [['Stock', 'Three portions of salmon used'], ['acc', '$54 added to income'], ['Dashboard', 'Delivery orders go up by one']]],
      ['8:30 pm', 'fix', 'Dishwasher is leaking', 1, 'Needs a date', false, [['rota', 'One extra kitchen hand for tomorrow'], ['acc', '$180 set aside for the repair'], ['Dashboard', 'Listed under Needs you today']]],
      ['7:12 pm', 'book', 'Party of 14, Saturday 7:00 pm', 3, 'Deposit due', false, [['pay', '$280 deposit asked for'], ['rota', 'One more server on Saturday'], ['Dashboard', 'Saturday is 82% full']]],
      ['4:40 pm', 'acc', 'Fish supplier, $860', 0, 'To pay', false, [['Stock', '18 kg of fish added'], ['Bank list', 'Due in 7 days'], ['Dashboard', 'Bills to pay go up by one']]],
      ['3:15 pm', 'rota', 'Jo swaps Sunday with Max', 2, 'Approved', true, [['acc', '6 hours of pay move from Jo to Max'], ['Dashboard', 'No gap on Sunday']]],
      ['1:50 pm', 'pay', 'Table 9, lunch for six, $214', 2, 'Paid', true, [['Stock', 'Six lunches taken off'], ['acc', '$214 added to income'], ['Dashboard', 'Sales go up by $214']]]],
    add: {
      title: 'Take an event booking once and every system has it', plan: 'Package', plans: { 'Set menu for 20': 900, 'Drinks and bites': 600, 'Private room': 350 }, per: '', place: 'Restaurant', start: 'Event date', name: 'Jordan Reyes', email: 'jordan@example.com',
      copies: [
        ['POS', 'ui-pos', 'Payment', [['Customer', '{name}'], ['Invoice', '{price}'], ['Taken on', '{day}'], ['Payment status', '{paid}']]],
        ['Payroll and shifts', 'ui-pay', 'Event diary', [['Event for', '{name}'], ['Date', '{day}'], ['Where', '{place}'], ['Package', '{plan}']]],
        ['Stock', 'ui-shop', 'Food and drink', [['Order for', '{plan}'], ['Kitchen', '{place}'], ['Needed by', '{day}']]],
        ['Prep list', 'ui-list', 'Kept up to date', [['Name', '{name}'], ['Phone', '{phone}'], ['Package', '{plan}'], ['Date', '{day}'], ['Kitchen', '{place}']]],
        ['Accounting', 'ui-book', 'Accounts', [['Customer', '{name}'], ['Income', '{price}'], ['Location', '{place}'], ['Payment status', '{paid}']]]]
    }
  },
  home: {
    tab: 'Home services', one: 'branch', many: 'branches', person: 'customer',
    src: [['Booking', 'ui-calendar', 'jobs', 'Google Calendar'], ['POS', 'ui-pos', 'payments', 'Loyverse', 71], ['Shopee and Lazada', 'ui-shop', 'online orders', ''], ['Payroll and shifts', 'ui-pay', 'crew shifts', 'HumanSoft'], ['Maintenance', 'ui-wrench', 'open repairs', 'UpKeep'], ['Accounting', 'ui-book', 'bills to pay', 'PEAK']],
    words: { ses: 'Crews', booked: 'Jobs', fill: 'Job slots filled', fail: 'Overdue invoices', shifts: 'Crew shifts', open: 'No cleaner', cost: 'Crew pay', left: 'Left after crews' },
    places: [['North', 6, 22, 26, 7480, 5, 4, 12, 2940], ['Central', 8, 31, 34, 10650, 9, 7, 16, 4080], ['South', 5, 12, 21, 3960, 3, 2, 10, 2310]],
    gaps: [[0, 'Deep clean, 9:00 am'], [2, 'Move-out clean, 1:00 pm']], gapText: ['job has no cleaner', 'jobs have no cleaner'], gapBtn: 'Text 4 free cleaners', gapDone: 'Cleaners texted',
    fails: [[0, 'Parker home', 210], [1, 'Quinn home', 180], [1, 'Bell Street office', 640], [2, 'Shah home', 160]], failText: ['invoice is overdue', 'invoices are overdue'],
    lowBtn: 'Offer slots to past customers', lowDone: 'Offer sent',
    sesBy: [['Homes', .6], ['Offices', .4]],
    bills: [['Cleaning supplies', 310], ['Fuel', 420], ['Van insurance', 260], ['Storage', 380], ['Phones', 90], ['Uniforms', 140], ['Laundry', 110]],
    types: ['Regular clean', 'Deep clean', 'Office', 'Move-out', 'Windows'], sales: [['Regular cleans', .52], ['One-off jobs', .3], ['Offices', .13], ['Extras', .05]], orders: ['Cleaning kits', 'Cloths', 'Refills', 'Gift cards'],
    fixes: [[1, 'Van 2, worn brakes', false], [0, 'Floor machine 3 service', true]],
    feed: [
      ['6:20 pm', 'book', 'Deep clean, 14 Mill Lane', 0, 'Needs a cleaner', false, [['rota', 'Tomorrow 9:00 am has nobody'], ['acc', '$210 invoice drafted'], ['Dashboard', 'Listed under Needs you today']]],
      ['5:05 pm', 'fix', 'Van 2 brakes are worn', 1, 'Needs a date', false, [['rota', 'Crew 5 moves to Van 6'], ['acc', '$340 set aside for the repair'], ['Dashboard', 'Listed under Needs you today']]],
      ['3:30 pm', 'pay', 'Bell Street office, $640', 1, 'Overdue', false, [['acc', 'Invoice stays open'], ['Dashboard', 'Overdue invoices stay at four']]],
      ['2:12 pm', 'shop', 'Order 77, one cleaning kit', 2, 'To pack', false, [['Stock', '9 kits become 8'], ['acc', '$42 added to income'], ['Dashboard', 'Online orders go up by one']]],
      ['12:40 pm', 'rota', 'Two hours of overtime, Rosa', 1, 'Approved', true, [['acc', 'Two hours added to pay'], ['Dashboard', 'Crew pay goes up']]],
      ['9:25 am', 'book', 'Weekly clean, the Hart family', 2, 'Confirmed', true, [['rota', 'Crew 2 on Tuesdays'], ['acc', 'Monthly invoice set up'], ['Dashboard', 'Tuesday is one job fuller']]]],
    add: {
      title: 'Add a customer once and every system has them', plan: 'Service', plans: { 'Weekly clean': 420, 'Every two weeks': 230, 'Monthly clean': 130 }, per: ' a month', place: 'Branch', start: 'First visit', name: 'Casey Lin', email: 'casey@example.com',
      copies: [
        ['POS', 'ui-pos', 'Billing', [['Customer', '{name}'], ['Charge', '{price}'], ['First charge', '{day}'], ['Payment status', '{paid}']]],
        ['Payroll and shifts', 'ui-pay', 'Crew schedule', [['Job for', '{name}'], ['First visit', '{day}'], ['Crew from', '{place}'], ['Service', '{plan}']]],
        ['Stock', 'ui-shop', 'Cleaning supplies', [['Supplies for', '{plan}'], ['Branch', '{place}'], ['Needed by', '{day}']]],
        ['Customer list', 'ui-list', 'Kept up to date', [['Name', '{name}'], ['Phone', '{phone}'], ['Email', '{email}'], ['Service', '{plan}'], ['Branch', '{place}']]],
        ['Accounting', 'ui-book', 'Accounts', [['Customer', '{name}'], ['Income', '{price}'], ['Location', '{place}'], ['Payment status', '{paid}']]]]
    }
  }
};
