// MorningBird's demo dashboard, working: press a number, a gym, a record or a to-do, or change the business.
// Copied from public/morningbird/demo/ (clients.js, app.js, index.html). The daily sync and adding a member stay in the demo.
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
      ['11:30 am', 'acc', 'Cleaning bill, $260', 2, 'To pay', false, [['Bank list', 'Due on the 30th'], ['Dashboard', 'Bills to pay go up by one']]]]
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
      ['10:15 am', 'acc', 'Lab bill, $1,140', 2, 'To pay', false, [['Bank list', 'Due on Monday'], ['Dashboard', 'Bills to pay go up by one']]]]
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
      ['1:50 pm', 'pay', 'Table 9, lunch for six, $214', 2, 'Paid', true, [['Stock', 'Six lunches taken off'], ['acc', '$214 added to income'], ['Dashboard', 'Sales go up by $214']]]]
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
      ['9:25 am', 'book', 'Weekly clean, the Hart family', 2, 'Confirmed', true, [['rota', 'Crew 2 on Tuesdays'], ['acc', 'Monthly invoice set up'], ['Dashboard', 'Tuesday is one job fuller']]]]
  }
};

const ICONS = {
 "ui-book": "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 width=%2224%22 height=%2224%22 fill=%22none%22 stroke=%22%2304140a%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M5 3h14v18H5zM9 8h6M9 12h6M9 16h3%22/%3E%3C/svg%3E",
 "ui-calendar": "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 width=%2224%22 height=%2224%22 fill=%22none%22 stroke=%22%2304140a%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cg fill=%22none%22 stroke=%22%2304140a%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22 stroke-width=%222%22%3E%3Cpath d=%22M8 2v4m8-4v4%22/%3E%3Crect width=%2218%22 height=%2218%22 x=%223%22 y=%224%22 rx=%222%22/%3E%3Cpath d=%22M3 10h18%22/%3E%3C/g%3E%3C/svg%3E",
 "ui-pay": "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 width=%2224%22 height=%2224%22 fill=%22none%22 stroke=%22%2304140a%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Ccircle cx=%229%22 cy=%228%22 r=%224%22/%3E%3Cpath d=%22M2 21c0-4 3-6 7-6s7 2 7 6M17 5a4 4 0 0 1 0 7M19 15c2 1 3 3 3 6%22/%3E%3C/svg%3E",
 "ui-pos": "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 width=%2224%22 height=%2224%22 fill=%22none%22 stroke=%22%2304140a%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Crect x=%224%22 y=%223%22 width=%2216%22 height=%2218%22 rx=%222%22/%3E%3Cpath d=%22M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01%22/%3E%3C/svg%3E",
 "ui-shop": "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 width=%2224%22 height=%2224%22 fill=%22none%22 stroke=%22%2304140a%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M5 8h14l1 13H4zM9 11V6a3 3 0 0 1 6 0v5%22/%3E%3C/svg%3E",
 "ui-wrench": "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 width=%2224%22 height=%2224%22 fill=%22none%22 stroke=%22%2304140a%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M14.5 6.5a4.5 4.5 0 0 1 6-1l-3 3 .5 2 2 .5 1.5-3a4.5 4.5 0 0 1-6.5 5L8 20a2.8 2.8 0 0 1-4-4l7-7a4.5 4.5 0 0 1 3.5-2.5%22/%3E%3C/svg%3E"
};

const CSS = `
:host{color-scheme:dark;
  
  --leaf:#b4efc4;--leaf-2:#d3f8dd;--dark:#04140a;--sign:Outfit,"Trebuchet MS",sans-serif;
  --bg:#000;--panel:#09110c;--soft:#111e16;--ink:#eff7f1;--muted:#a3b8aa;--line:#213228;--rule:#3f5c4a;
  --ok:#8fe0a8;--ok-ink:var(--dark);--ok-soft:#174128;--wait:#ffcf8a;--wait-soft:#3a2b12;--pick:#1c3a27;
  --c1:#7fd69a;--c2:#43604f}
*{box-sizing:border-box;min-width:0}
h2,h3,p{margin:0}
button{font:inherit;color:inherit;cursor:pointer}
:focus-visible{outline:3px solid var(--leaf);outline-offset:2px}
img{display:block}
.dash{container-type:inline-size;padding:18px}
.dash>*+*{margin-top:14px}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chips button{min-height:40px;padding:0 15px;border:1px solid var(--rule);border-radius:12px;background:none;font-size:15px}
.chips button:hover{border-color:var(--ink)}
.chips button[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--bg);font-weight:600}
.kpi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.kpi button{border:2px solid transparent;border-radius:12px;background:var(--soft);padding:12px 13px;text-align:left;font-size:14px;line-height:1.3;color:var(--muted);transition:transform .15s,background .3s}
.kpi button{display:flex;flex-direction:column}
.kpi .from{margin-top:auto!important;padding-top:9px}
.kpi button:hover{transform:translateY(-2px)}
.kpi button[aria-pressed=true]{border-color:var(--ink);background:var(--panel)}
.kpi strong{display:block;color:var(--ink);font-size:clamp(26px,2.5vw,34px);line-height:1.2;font-weight:600;letter-spacing:-.02em;margin:3px 0 1px}
.kpi .from{display:flex;gap:4px;margin-top:9px}
.from img{width:16px;height:16px;background:var(--leaf);border-radius:4px;padding:2px;box-sizing:content-box}
.two{display:grid;gap:10px}
.box{border-radius:12px;background:var(--soft);padding:14px;transition:background .3s}
.kpi button.pick,.box.pick,.todo li.pick{background:var(--pick)}
@container (min-width:620px){.kpi{grid-template-columns:repeat(4,minmax(0,1fr))}.two{grid-template-columns:repeat(2,minmax(0,1fr))}}
h3{font-size:16px;font-weight:600;line-height:1.3}
.hh{display:flex;flex-wrap:wrap;gap:2px 14px;justify-content:space-between;margin-bottom:10px}
.hh p{font-size:14px;color:var(--muted);font-variant-numeric:tabular-nums}
.days{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;height:178px}
.days button{display:flex;flex-direction:column;justify-content:flex-end;gap:5px;border:0;background:none;padding:0;font-size:13px;color:var(--muted);text-align:center;border-radius:6px}
.days i{display:block;width:min(100%,26px);margin:0 auto;border-radius:4px 4px 0 0;background:var(--c1);opacity:.42;transition:height .6s cubic-bezier(.2,.7,.2,1),opacity .15s}
.days .on i{opacity:1}
.days .on{color:var(--ink);font-weight:600}
.row{width:100%;display:grid;grid-template-columns:minmax(76px,30%) minmax(0,1fr) minmax(58px,auto);gap:10px;align-items:center;min-height:42px;padding:0 6px;margin:0;border:0;border-radius:4px;background:none;text-align:left;font-size:15px;line-height:1.25;font-variant-numeric:tabular-nums}
.row span:nth-child(3){text-align:right}
button.row{grid-template-columns:minmax(76px,30%) minmax(0,1fr) minmax(58px,auto) 8px}
button.row:hover{background:var(--panel)}
.row.at,.todo li.at{background:var(--panel);box-shadow:0 0 0 2px var(--ink);border-radius:4px}
.gt{width:8px;height:14px;color:var(--muted)}
.track{display:flex;gap:2px;height:14px}
.track i{display:block;height:100%;border-radius:0 4px 4px 0;width:0;background:var(--c1);transition:width .6s cubic-bezier(.2,.7,.2,1)}
.track i.a{background:var(--c2)}
.track i.a:not(:last-child){border-radius:0}
.key{display:flex;gap:14px}
.key span::before{content:"";display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;background:var(--c1)}
.key .a::before{background:var(--c2)}
.todo{list-style:none;margin:8px 0 0;padding:0;border-top:1px solid var(--line)}
.todo li{border-bottom:1px solid var(--line)}
.todo li:last-child{border:0}
.todo .t{width:100%;min-height:50px;display:grid;grid-template-columns:22px minmax(0,1fr) auto 8px;gap:12px;align-items:center;border:0;background:none;padding:8px 6px;text-align:left;font-size:16px;line-height:1.35}
.todo .t:hover{background:var(--soft)}
.todo .t>span:nth-child(3){font-size:14px;color:var(--muted)}
.todo .t .ok{color:var(--ok)!important;font-weight:600}
.todo img{width:18px;height:18px;background:var(--leaf);border-radius:5px;padding:2px;box-sizing:content-box}
.lines{margin:0;padding:0;list-style:none;font-size:15px}
.lines li{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid var(--line)}
.lines li:last-child{border:0}
.lines span:last-child{text-align:right;color:var(--muted)}
.do{min-height:44px;padding:0 16px;border:0;border-radius:12px;background:var(--ok);color:var(--ok-ink);font-weight:600}
.do.un{background:none;color:var(--ink);border:1px solid var(--rule)}
.none{padding:12px 4px;color:var(--muted)}
#full .chips button{min-height:44px;border:0;border-radius:12px;font-weight:600}
#full .chips button:hover{background:rgb(180 239 196/.1)}
#full .chips button[aria-pressed=true]{background:var(--leaf);color:var(--dark)}
#full .kpi button{border:0;border-radius:12px;padding:15px 16px;background:var(--panel)}
#full .kpi button:hover{background:var(--soft)}
#full .kpi strong{font-size:clamp(30px,3.1vw,42px);line-height:1.15}
#full .kpi button[aria-pressed=true]{background:var(--pick);color:var(--muted);box-shadow:inset 0 0 0 1px var(--leaf)}
#full .kpi strong{color:var(--leaf)}
#full .kpi button.pick{background:var(--pick);color:var(--muted)}
#full .kpi button.pick strong{color:var(--ink)}
#full .box,#full .fresh,#full>div:last-child{background:var(--panel);border-radius:12px;padding:18px;box-shadow:0 0 0 1px var(--line)}
#full .box.pick,#full .todo li.pick{background:var(--pick)}
#full button.row:hover,#full .row.at{background:var(--soft)}
#full{padding:0}
.card{background:var(--panel);border-radius:12px;padding:18px;box-shadow:0 0 0 1px var(--line)}
.card h2{font-size:17px;font-weight:600;line-height:1.3;margin-bottom:8px}
.conn{width:100%;min-height:46px;display:grid;grid-template-columns:22px minmax(0,1fr) 12px;gap:12px;align-items:center;padding:4px 8px;margin:0 -8px;width:calc(100% + 16px);border:0;border-radius:4px;background:none;text-align:left;line-height:1.25}
.conn:hover{background:var(--soft)}
.conn[aria-pressed=true]{background:var(--pick)}
.conn small{display:block;font-size:14px;color:var(--muted)}
.conn img{width:18px;height:18px;object-fit:contain;background:var(--leaf);border-radius:5px;padding:2px;box-sizing:content-box}
.conn i{width:11px;height:11px;border-radius:50%;background:var(--ok);box-shadow:0 0 0 4px color-mix(in srgb,var(--ok) 22%,transparent)}
.link{width:100%;min-height:44px;margin-top:10px;border:1px solid var(--rule);border-radius:12px;background:none;font-weight:600}
.link:hover{border-color:var(--ink)}
.card p{font-size:15px;color:var(--muted);line-height:1.4}
.went .split{display:flex;gap:2px;height:22px;margin:8px 0;border-radius:6px;overflow:hidden;background:var(--line)}
.split i{background:var(--c1)}
.split .a{background:var(--c2)}
@keyframes in{from{opacity:0;transform:translateX(32px)}}
.ph{flex:none;display:flex;gap:4px;align-items:center;padding:6px 8px 6px 18px;border-bottom:1px solid var(--line)}
.ph p{flex:1;font-size:14px;color:var(--muted);font-variant-numeric:tabular-nums}
.ph button{width:44px;height:44px;border:0;border-radius:50%;background:none;display:grid;place-items:center}
.ph button:hover{background:var(--soft)}
.ph button:disabled{opacity:.35;cursor:default}
.ph svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#p-body{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px 18px 18px;display:grid;gap:16px;align-content:start}
.pt{display:flex;gap:12px;align-items:start;justify-content:space-between}
.pt h2{font-size:22px;font-weight:600;line-height:1.2;letter-spacing:-.01em;outline:0}
.badge{flex:none;border-radius:12px;padding:3px 10px;font-size:13px;font-weight:600;white-space:nowrap;background:var(--wait-soft);color:var(--wait)}
.badge.ok{background:var(--ok-soft);color:var(--leaf)}
.facts{margin:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 16px}
.facts dt{font-size:14px;color:var(--muted);line-height:1.3}
.facts dd{margin:0;font-size:22px;font-weight:600;line-height:1.3;font-variant-numeric:tabular-nums}
.facts .vs{font-size:13px;font-weight:400;color:var(--muted)}
.facts .sm{font-size:16px;margin-top:2px}
.facts img,.jh img{display:inline-block;vertical-align:-4px;width:16px;height:16px;object-fit:contain;background:var(--leaf);border-radius:4px;padding:2px;box-sizing:content-box;margin-right:8px}
.went .key{flex-wrap:wrap;gap:2px 14px;font-size:14px;color:var(--muted)}
.ptabs{display:flex;border-bottom:1px solid var(--line)}
.ptabs button{flex:1 1 auto;min-height:44px;padding:0 4px;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;background:none;font-size:15px;color:var(--muted)}
.ptabs button[aria-pressed=true]{color:var(--ink);font-weight:600;border-color:var(--ink)}
.tabbed{margin-top:-8px;min-height:210px}
.tabbed .row{padding:0;grid-template-columns:minmax(0,38%) minmax(0,1fr) minmax(58px,auto)}
.job{padding:12px 0;border-bottom:1px solid var(--line)}
.job:last-child{border:0}
.jh{display:flex;align-items:start;line-height:1.35}
.jh img{flex:none}
.did{color:var(--ok);font-weight:600;margin-bottom:8px}
#p-body .do{width:100%}
#p-body .link{margin:0}
@keyframes up{from{transform:translateY(100%)}}
.eg{font-size:14px;font-weight:400;color:var(--muted);white-space:nowrap}
.todo small{display:block;font-size:14px;color:var(--muted);line-height:1.35}
.fresh .hh{margin:0}
.path{list-style:none;margin:12px 0 0;padding:0}
.path li{position:relative;display:grid;grid-template-columns:22px minmax(0,1fr);gap:12px;padding-bottom:18px;font-size:15px;line-height:1.35;animation:reach .35s calc(var(--i)*.22s) both}
.path li:last-child{padding:0}
.path b{display:block}
.path img,.path .dot{width:18px;height:18px;border-radius:50%;background:var(--leaf);padding:2px;box-sizing:content-box}
.path .dot{padding:0;margin:5px;width:12px;height:12px}
.path li:last-child .dot{background:#fff;box-shadow:0 0 18px 5px rgb(180 239 196/.55)}
.path li:not(:last-child)::before{content:"";position:absolute;left:10px;top:24px;bottom:2px;width:2px;background:var(--rule)}
@keyframes reach{from{opacity:0}}
:host{display:block;color:var(--ink);background:#000;font:16px/1.5 Figtree,system-ui,sans-serif;text-align:left}
[hidden]{display:none!important}h2,h3,p{margin:0}a{color:inherit}
main{max-width:1504px;margin:auto;padding:0 var(--side) 40px;--side:clamp(16px,2.7vw,40px)}
/* the header stays at the top of the window until this section has gone by */
.head{position:sticky;top:0;z-index:4;margin:0 calc(var(--side)*-1);padding:0 var(--side);background:#000}
.in{display:flex;gap:12px 24px;align-items:center;justify-content:space-between;min-height:92px}
.logo{position:relative;flex:none;width:138px;height:67px;font:300 22.4px/1 var(--sign);letter-spacing:-.02em;color:var(--ink);text-decoration:none}
.logo svg{position:absolute;left:31px;top:0;width:59px;fill:var(--leaf)}.logo span{position:absolute;left:0;top:42px;-webkit-text-stroke:2px #000;paint-order:stroke fill}
.end,.pickc,.tabs{display:flex;gap:10px 16px;align-items:center}.tabs{gap:4px}
.pickc select{min-height:44px;padding:0 12px;border:1px solid var(--rule);border-radius:12px;background:#000;color:var(--leaf);font:600 16px Figtree,system-ui,sans-serif}.pickc option{background:#0a120d}
.tabs>*{display:flex;align-items:center;min-height:44px;padding:0 14px;border-radius:12px;font-weight:600;color:var(--leaf);text-decoration:none;white-space:nowrap}.tabs a:hover{background:rgb(180 239 196/.1)}.tabs .now{background:var(--leaf);color:var(--dark)}
.start{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:12px;background:var(--leaf);color:var(--dark);font-weight:700;text-decoration:none;white-space:nowrap}.start:hover{background:var(--leaf-2)}
.top{padding:14px 0 26px}.h1{font:300 clamp(34px,3.9vw,54px)/1.1 var(--sign);letter-spacing:-.025em;text-wrap:balance}.top p{margin-top:10px;max-width:78ch}
a.link{display:flex;align-items:center;justify-content:center;text-decoration:none}
.note{margin-top:18px;font-size:14px;color:var(--muted)}
.board{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:18px;align-items:start}
.side{display:grid;gap:14px}.paneled .side{visibility:hidden}
/* details beside the dashboard, held under the header for as long as the dashboard lasts */
#panel{grid-column:2;grid-row:1;position:sticky;z-index:3;top:100px;max-height:calc(100dvh - 116px);display:flex;flex-direction:column;background:var(--panel);border-radius:12px;box-shadow:0 0 0 1px var(--rule);overflow:hidden;animation:in .24s cubic-bezier(.2,.7,.2,1)}
.ph svg{pointer-events:none}
@media(max-width:1100px){.tabs{display:none}}
@media(max-width:1000px){.board{grid-template-columns:minmax(0,1fr)}.paneled .board{grid-template-columns:minmax(0,1fr) 340px}.paneled .side{display:none}}
@media(max-width:640px){
 main{padding-bottom:28px}.in{min-height:64px;gap:10px}.logo{width:104px;height:50px;font-size:16.9px}.logo svg{left:24px;width:44px}.logo span{top:31px}
 .pickc label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.pickc select{max-width:44vw}.start{padding:0 14px}
 .top{padding:14px 0 20px}.board,.paneled .board{display:block}.side{margin-top:14px}
 .kpi{grid-template-columns:repeat(2,minmax(0,1fr))}.two{grid-template-columns:minmax(0,1fr)}
 #panel{top:auto;bottom:0;margin:14px calc(var(--side)*-1) -28px;height:62dvh;max-height:none;border-radius:12px 12px 0 0;box-shadow:0 -12px 40px -8px #000,0 0 0 1px var(--rule);animation-name:up}
 .paneled .note{display:none}
}
@media(max-width:360px){.in{gap:8px}.end{gap:8px}.logo{width:80px;font-size:13px}.logo svg{left:22px;width:34px}.logo span{top:25px}.pickc select{max-width:112px;padding:0 6px;font-size:14px}.start{padding:0 10px;font-size:14px}}
@media(prefers-reduced-motion:reduce){*,*::before{animation:none!important;transition:none!important}}
`;

const HTML = `<main id="main">
<div class="head" id="head"><div class="in"><a class="logo" id="logo" aria-label="MorningBird"><svg viewBox="0 0 100 100" aria-hidden="true"><linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="100"><stop offset=".67" stop-color="#b4efc4"/><stop offset=".77" stop-color="#3a6f50"/></linearGradient><g fill="none" stroke="url(#fade)" stroke-width="1.95" stroke-linecap="round"><path opacity=".82" d="M58.5 36.8h0M60.8 37.7h0M65.1 40h0M69 43.1h0M74.8 51.1h0M77.1 58.1h0M77.4 60.5h0M77.5 63h0M77.4 65.5h0M77.1 67.9h0M74.8 74.9h0M69 82.9h0M65.1 86h0M60.8 88.3h0M58.5 89.2h0M53.7 90.3h0M51.2 90.5h0M48.8 90.5h0M46.3 90.3h0M41.5 89.2h0M39.2 88.3h0M34.9 86h0M31 82.9h0M25.2 74.9h0M22.9 67.9h0M22.6 65.5h0M22.5 63h0M22.6 60.5h0M22.9 58.1h0M25.2 51.1h0M31 43.1h0M34.9 40h0M39.2 37.7h0M41.5 36.8h0M57.4 33.9h0M59.7 34.6h0M62.1 35.5h0M64.3 36.6h0M68.4 86.7h0M66.4 88.1h0M64.3 89.4h0M62.1 90.5h0M59.7 91.4h0M57.4 92.1h0M54.9 92.6h0M52.5 92.9h0M50 93h0M47.5 92.9h0M45.1 92.6h0M42.6 92.1h0M40.3 91.4h0M37.9 90.5h0M35.7 89.4h0M33.6 88.1h0M31.6 86.7h0M35.7 36.6h0M37.9 35.5h0M40.3 34.6h0M42.6 33.9h0M58.6 31.7h0M61 32.4h0M63.3 33.3h0M65.5 34.4h0M67.7 35.7h0M69.7 37.2h0M71.6 87.3h0M69.7 88.8h0M67.7 90.3h0M65.5 91.6h0M63.3 92.7h0M61 93.6h0M58.6 94.3h0M56.2 94.9h0M43.8 94.9h0M41.4 94.3h0M39 93.6h0M36.7 92.7h0M34.5 91.6h0M32.3 90.3h0M30.3 88.8h0M28.4 87.3h0M30.3 37.2h0M32.3 35.7h0M34.5 34.4h0M36.7 33.3h0M39 32.4h0M41.4 31.7h0M55 28.4h0M57.4 28.8h0M59.9 29.4h0M62.2 30.2h0M64.5 31.2h0M66.8 32.3h0M68.9 33.6h0M71 35h0M72.9 36.5h0M74.7 38.3h0M76.5 40.1h0M78 42h0M79.4 44.1h0M80.7 46.2h0M81.8 48.5h0M82.8 50.8h0M83.6 53.1h0M84.2 55.6h0M84.6 58h0M84.9 60.5h0M85 63h0M84.9 65.5h0M84.6 68h0M84.2 70.4h0M83.6 72.9h0M82.8 75.2h0M81.8 77.5h0M80.7 79.8h0M79.4 81.9h0M78 84h0M76.5 85.9h0M74.7 87.7h0M72.9 89.5h0M71 91h0M68.9 92.4h0M66.8 93.7h0M33.2 93.7h0M31.1 92.4h0M29 91h0M27.1 89.5h0M25.3 87.7h0M23.5 85.9h0M22 84h0M20.6 81.9h0M19.3 79.8h0M18.2 77.5h0M17.2 75.2h0M16.4 72.9h0M15.8 70.4h0M15.4 68h0M15.1 65.5h0M15 63h0M15.1 60.5h0M15.4 58h0M15.8 55.6h0M16.4 53.1h0M17.2 50.8h0M18.2 48.5h0M19.3 46.2h0M20.6 44.1h0M22 42h0M23.5 40.1h0M25.3 38.3h0M27.1 36.5h0M29 35h0M31.1 33.6h0M33.2 32.3h0M35.5 31.2h0M37.8 30.2h0M40.1 29.4h0M42.6 28.8h0M45 28.4h0M51.3 25.5h0M53.8 25.7h0M56.2 26h0M58.7 26.5h0M61.1 27.2h0M63.5 28h0M65.8 29h0M68 30.1h0M70.2 31.4h0M72.2 32.8h0M74.2 34.4h0M76.1 36h0M77.8 37.8h0M79.4 39.8h0M80.9 41.8h0M82.3 43.9h0M83.5 46.1h0M84.5 48.4h0M85.4 50.7h0M86.2 53.1h0M86.7 55.5h0M87.2 58h0M87.4 60.5h0M87.5 63h0M87.4 65.5h0M87.2 68h0M86.7 70.5h0M86.2 72.9h0M85.4 75.3h0M84.5 77.6h0M83.5 79.9h0M82.3 82.1h0M80.9 84.2h0M79.4 86.2h0M20.6 86.2h0M19.1 84.2h0M17.7 82.1h0M16.5 79.9h0M15.5 77.6h0M14.6 75.3h0M13.8 72.9h0M13.3 70.5h0M12.8 68h0M12.6 65.5h0M12.5 63h0M12.6 60.5h0M12.8 58h0M13.3 55.5h0M13.8 53.1h0M14.6 50.7h0M15.5 48.4h0M16.5 46.1h0M17.7 43.9h0M19.1 41.8h0M20.6 39.8h0M22.2 37.8h0M23.9 36h0M25.8 34.4h0M27.8 32.8h0M29.8 31.4h0M32 30.1h0M34.2 29h0M36.5 28h0M38.9 27.2h0M41.3 26.5h0M43.8 26h0M46.2 25.7h0M48.7 25.5h0M50 23h0M52.5 23.1h0M55 23.3h0M57.5 23.7h0M59.9 24.3h0M62.4 25h0M64.7 25.8h0M67 26.8h0M69.3 27.9h0M71.4 29.2h0M73.5 30.6h0M77.4 33.8h0M79.2 35.6h0M80.8 37.5h0M82.4 39.5h0M83.8 41.6h0M85.1 43.7h0M86.2 46h0M87.2 48.3h0M88 50.6h0M88.7 53.1h0M89.3 55.5h0M89.7 58h0M89.9 60.5h0M90 63h0M89.9 65.5h0M89.7 68h0M89.3 70.5h0M10.7 70.5h0M10.3 68h0M10.1 65.5h0M10 63h0M10.1 60.5h0M10.3 58h0M10.7 55.5h0M11.3 53.1h0M12 50.6h0M12.8 48.3h0M13.8 46h0M14.9 43.7h0M16.2 41.6h0M17.6 39.5h0M19.2 37.5h0M20.8 35.6h0M22.6 33.8h0M26.5 30.6h0M28.6 29.2h0M30.7 27.9h0M33 26.8h0M35.3 25.8h0M37.6 25h0M40.1 24.3h0M42.5 23.7h0M45 23.3h0M47.5 23.1h0M51.3 20.5h0M53.8 20.7h0M56.3 21h0M58.8 21.4h0M61.2 22h0M63.6 22.7h0M66 23.6h0M68.3 24.6h0M31.7 24.6h0M34 23.6h0M36.4 22.7h0M38.8 22h0M41.2 21.4h0M43.7 21h0M46.2 20.7h0M48.7 20.5h0M50 18h0M52.5 18.1h0M55 18.3h0M57.4 18.6h0M59.8 19.1h0M62.2 19.7h0M64.6 20.4h0M66.9 21.3h0M33.1 21.3h0M35.4 20.4h0M37.8 19.7h0M40.2 19.1h0M42.6 18.6h0M45 18.3h0M47.5 18.1h0M51.2 15.5h0M53.7 15.6h0M56.2 15.9h0M58.7 16.3h0M61.1 16.8h0M63.5 17.5h0M36.5 17.5h0M38.9 16.8h0M41.3 16.3h0M43.8 15.9h0M46.3 15.6h0M48.8 15.5h0M50 13h0M52.5 13.1h0M55 13.2h0M57.5 13.6h0M59.9 14h0M40.1 14h0M42.5 13.6h0M45 13.2h0M47.5 13.1h0"/><path d="M50 63h0M51.2 60.8h0M52.5 63h0M51.2 65.2h0M48.8 65.2h0M47.5 63h0M48.8 60.8h0M50 58h0M52.5 58.7h0M54.3 60.5h0M55 63h0M54.3 65.5h0M52.5 67.3h0M50 68h0M47.5 67.3h0M45.7 65.5h0M45 63h0M45.7 60.5h0M47.5 58.7h0M51.3 55.6h0M53.8 56.5h0M55.7 58.2h0M57 60.4h0M57.5 63h0M57 65.6h0M55.7 67.8h0M53.8 69.5h0M51.3 70.4h0M48.7 70.4h0M46.2 69.5h0M44.3 67.8h0M43 65.6h0M42.5 63h0M43 60.4h0M44.3 58.2h0M46.2 56.5h0M48.7 55.6h0M50 53h0M52.4 53.3h0M54.6 54.1h0M56.6 55.5h0M58.2 57.3h0M59.4 59.5h0M59.9 61.8h0M59.9 64.2h0M59.4 66.5h0M58.2 68.7h0M56.6 70.5h0M54.6 71.9h0M52.4 72.7h0M50 73h0M47.6 72.7h0M45.4 71.9h0M43.4 70.5h0M41.8 68.7h0M40.6 66.5h0M40.1 64.2h0M40.1 61.8h0M40.6 59.5h0M41.8 57.3h0M43.4 55.5h0M45.4 54.1h0M47.6 53.3h0M51.2 50.6h0M53.6 51h0M55.9 52h0M57.9 53.3h0M59.7 55.1h0M61 57.1h0M62 59.4h0M62.4 61.8h0M62.4 64.2h0M62 66.6h0M61 68.9h0M59.7 70.9h0M57.9 72.7h0M55.9 74h0M53.6 75h0M51.2 75.4h0M48.8 75.4h0M46.4 75h0M44.1 74h0M42.1 72.7h0M40.3 70.9h0M39 68.9h0M38 66.6h0M37.6 64.2h0M37.6 61.8h0M38 59.4h0M39 57.1h0M40.3 55.1h0M42.1 53.3h0M44.1 52h0M46.4 51h0M48.8 50.6h0M50 48h0M52.5 48.2h0M54.9 48.8h0M57.1 49.8h0M59.2 51.2h0M61 52.8h0M62.6 54.8h0M63.7 57h0M64.5 59.3h0M64.9 61.8h0M64.9 64.2h0M64.5 66.7h0M63.7 69h0M62.6 71.2h0M61 73.2h0M59.2 74.8h0M57.1 76.2h0M54.9 77.2h0M52.5 77.8h0M50 78h0M47.5 77.8h0M45.1 77.2h0M42.9 76.2h0M40.8 74.8h0M39 73.2h0M37.4 71.2h0M36.3 69h0M35.5 66.7h0M35.1 64.2h0M35.1 61.8h0M35.5 59.3h0M36.3 57h0M37.4 54.8h0M39 52.8h0M40.8 51.2h0M42.9 49.8h0M45.1 48.8h0M47.5 48.2h0M51.2 45.5h0M53.7 45.9h0M56.1 46.6h0M58.4 47.6h0M60.5 49h0M62.4 50.6h0M64 52.5h0M65.4 54.6h0M66.4 56.9h0M67.1 59.3h0M67.5 61.8h0M67.5 64.2h0M67.1 66.7h0M66.4 69.1h0M65.4 71.4h0M64 73.5h0M62.4 75.4h0M60.5 77h0M58.4 78.4h0M56.1 79.4h0M53.7 80.1h0M51.2 80.5h0M48.8 80.5h0M46.3 80.1h0M43.9 79.4h0M41.6 78.4h0M39.5 77h0M37.6 75.4h0M36 73.5h0M34.6 71.4h0M33.6 69.1h0M32.9 66.7h0M32.5 64.2h0M32.5 61.8h0M32.9 59.3h0M33.6 56.9h0M34.6 54.6h0M36 52.5h0M37.6 50.6h0M39.5 49h0M41.6 47.6h0M43.9 46.6h0M46.3 45.9h0M48.8 45.5h0M50 43h0M52.5 43.2h0M55 43.6h0M57.4 44.4h0M59.6 45.5h0M61.8 46.8h0M63.7 48.4h0M65.4 50.3h0M66.9 52.3h0M68.1 54.5h0M69 56.8h0M69.6 59.3h0M70 61.7h0M70 64.3h0M69.6 66.7h0M69 69.2h0M68.1 71.5h0M66.9 73.7h0M65.4 75.7h0M63.7 77.6h0M61.8 79.2h0M59.6 80.5h0M57.4 81.6h0M55 82.4h0M52.5 82.8h0M50 83h0M47.5 82.8h0M45 82.4h0M42.6 81.6h0M40.4 80.5h0M38.2 79.2h0M36.3 77.6h0M34.6 75.7h0M33.1 73.7h0M31.9 71.5h0M31 69.2h0M30.4 66.7h0M30 64.3h0M30 61.7h0M30.4 59.3h0M31 56.8h0M31.9 54.5h0M33.1 52.3h0M34.6 50.3h0M36.3 48.4h0M38.2 46.8h0M40.4 45.5h0M42.6 44.4h0M45 43.6h0M47.5 43.2h0M53.8 40.8h0M56.2 41.4h0M58.6 42.2h0M60.9 43.3h0M63 44.6h0M65 46.2h0M66.8 48h0M68.4 50h0M69.7 52.1h0M70.8 54.4h0M71.6 56.8h0M72.2 59.2h0M72.5 61.7h0M72.5 64.3h0M72.2 66.8h0M71.6 69.2h0M70.8 71.6h0M69.7 73.9h0M68.4 76h0M66.8 78h0M65 79.8h0M63 81.4h0M60.9 82.7h0M58.6 83.8h0M56.2 84.6h0M53.8 85.2h0M51.3 85.5h0M48.7 85.5h0M46.2 85.2h0M43.8 84.6h0M41.4 83.8h0M39.1 82.7h0M37 81.4h0M35 79.8h0M33.2 78h0M31.6 76h0M30.3 73.9h0M29.2 71.6h0M28.4 69.2h0M27.8 66.8h0M27.5 64.3h0M27.5 61.7h0M27.8 59.2h0M28.4 56.8h0M29.2 54.4h0M30.3 52.1h0M31.6 50h0M33.2 48h0M35 46.2h0M37 44.6h0M39.1 43.3h0M41.4 42.2h0M43.8 41.4h0M46.2 40.8h0M55 38.5h0M57.5 39.1h0M59.9 40h0M62.1 41.1h0M64.3 42.5h0M66.3 44h0M68.1 45.8h0M69.8 47.7h0M71.2 49.8h0M72.4 52h0M73.4 54.3h0M74.2 56.7h0M74.7 59.2h0M75 61.7h0M75 64.3h0M74.7 66.8h0M74.2 69.3h0M73.4 71.7h0M72.4 74h0M71.2 76.2h0M69.8 78.3h0M68.1 80.2h0M66.3 82h0M64.3 83.5h0M62.1 84.9h0M59.9 86h0M57.5 86.9h0M55 87.5h0M52.5 87.9h0M50 88h0M47.5 87.9h0M45 87.5h0M42.5 86.9h0M40.1 86h0M37.9 84.9h0M35.7 83.5h0M33.7 82h0M31.9 80.2h0M30.2 78.3h0M28.8 76.2h0M27.6 74h0M26.6 71.7h0M25.8 69.3h0M25.3 66.8h0M25 64.3h0M25 61.7h0M25.3 59.2h0M25.8 56.7h0M26.6 54.3h0M27.6 52h0M28.8 49.8h0M30.2 47.7h0M31.9 45.8h0M33.7 44h0M35.7 42.5h0M37.9 41.1h0M40.1 40h0M42.5 39.1h0M45 38.5h0M56.1 36.2h0M63 38.8h0M67.1 41.5h0M70.7 44.9h0M72.2 46.8h0M73.6 48.9h0M75.7 53.3h0M76.5 55.7h0M76.5 70.3h0M75.7 72.7h0M73.6 77.1h0M72.2 79.2h0M70.7 81.1h0M67.1 84.5h0M63 87.2h0M56.1 89.8h0M43.9 89.8h0M37 87.2h0M32.9 84.5h0M29.3 81.1h0M27.8 79.2h0M26.4 77.1h0M24.3 72.7h0M23.5 70.3h0M23.5 55.7h0M24.3 53.3h0M26.4 48.9h0M27.8 46.8h0M29.3 44.9h0M32.9 41.5h0M37 38.8h0M43.9 36.2h0"/></g></svg><span>MorningBird</span></a>
<div class="end"><div class="pickc"><label for="client">Show it for</label><select id="client"></select></div>
<nav class="tabs" aria-label="More of the demo"><span class="now">Dashboard</span><a id="m-sync">Daily sync</a><a id="m-add"></a></nav></div>
<a class="start" id="start">Start free</a></div></div>
<header class="top"><h3 class="h1" id="d-title"></h3><p id="d-sub"></p></header>
<div class="board" id="board"><div class="dash" id="full"></div>
<div class="side"><div class="card"><h2>Connected systems</h2><div id="conns"></div><a class="link" id="sync">Watch the daily sync</a></div></div>
<aside id="panel" aria-labelledby="p-title" hidden><div class="ph"><p id="p-count" role="status"></p><button type="button" data-step="-1" aria-label="Previous"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2.5L4.5 8l5.5 5.5"/></svg></button><button type="button" data-step="1" aria-label="Next"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2.5L11.5 8 6 13.5"/></svg></button><button type="button" data-close aria-label="Close details"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button></div><div id="p-body"></div></aside></div>
<p class="note">A demo with a made-up business and sample figures.</p>
</main>`;

// el: where it goes. home: the address of MorningBird's own page, for the links into the demo.
export function mount(el, { home }) {
if(el.shadowRoot)return;
const root=el.attachShadow({mode:'open'}); root.innerHTML='<style>'+CSS+'</style>'+HTML;
const $=i=>root.getElementById(i), still=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('logo').href=home; $('start').href=home+'#start';
const all=(s,e=root)=>[...e.querySelectorAll(s)];
const cap=s=>s[0].toUpperCase()+s.slice(1);
const usd=n=>'$'+Math.round(n).toLocaleString('en-US'), pct=(a,b)=>b?Math.round(a/b*100):0, add=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const ago=n=>{const d=new Date;d.setDate(d.getDate()-n);return d}, wk=(d,l)=>d.toLocaleDateString('en-US',{weekday:l});
const SK='<span class="sk"></span>', next=f=>still?f():requestAnimationFrame(()=>requestAnimationFrame(f));
const ROLES=['book','pay','shop','rota','fix','acc'];

let biz, C, P, SRC;                               // the business on show and what is worked out from it
let place=-1, kpi='rev', dayAt=7, pick='';        // what is clicked
let panel=null, tab='rev';                        // the item open beside the dashboard, {kind:'place'|'todo'|'new', id}, and its tab
const memory={}, mine=()=>memory[biz]??={done:new Set};   // per business: to-dos done
const img=(id,alt='')=>`<img src="${ICONS[SRC.find(s=>s.id===id).icon]}" alt="${alt}">`;
const pk=ids=>pick&&ids.includes(pick)?' pick':'';

function load(id){
  biz=id; C=CLIENTS[id];
  P=C.places.map(([name,ses,booked,spots,rev,ords,bills,shifts,cost],i)=>({i,name,ses,booked,spots,rev,ords,bills,shifts,cost,fix:C.fixes.filter(f=>f[0]===i).length,open:C.gaps.filter(g=>g[0]===i).length,fail:C.fails.filter(f=>f[0]===i).length}));
  const S=k=>add(P,p=>p[k]), n={book:S('booked'),shop:S('ords'),rota:S('shifts'),fix:S('fix'),acc:S('bills')};
  SRC=C.src.map(([name,icon,unit,eg,num],i)=>({id:ROLES[i],name,icon,unit,eg:eg?` <span class="eg">e.g. ${eg}</span>`:'',n:num??n[ROLES[i]],slow:i===5}));
}

// One place on one of the last eight days (7 = yesterday, 0 = the same weekday last week).
const CURVE={rev:[.94,.98,.91,1.03,.96,1.05,.99,1],booked:[.96,.93,.98,.95,1.01,.97,1.02,1],cost:[.98,1,.97,1.01,.99,1.02,1,1],ords:[.8,1.1,.9,.7,1.2,.9,1.1,1]};
const at=(p,k,d)=>d===7?p[k]:Math.min(k==='booked'?p.spots:1e9,Math.round(p[k]*(CURVE[k][d]+((p.i*7+d*5+k.length*3)%9-4)*.006)));
const KPI={
  rev:{name:()=>'Sales',s:['pay'],of:(ps,d)=>add(ps,p=>at(p,'rev',d)),f:usd},
  left:{name:()=>C.words.left,s:['pay','rota'],of:(ps,d)=>add(ps,p=>at(p,'rev',d)-at(p,'cost',d)),f:usd},
  fill:{name:()=>C.words.fill,s:['book'],of:(ps,d)=>pct(add(ps,p=>at(p,'booked',d)),add(ps,p=>p.spots)),f:n=>n+'%'},
  orders:{name:()=>cap(C.src[2][2]),s:['shop'],of:(ps,d)=>add(ps,p=>at(p,'ords',d)),f:n=>n}
};
function versus(k,ps){
  const a=KPI[k].of(ps,0),b=KPI[k].of(ps,7),d=b-a;
  const n=k==='fill'?Math.abs(d)+' point'+(Math.abs(d)===1?'':'s'):k==='orders'?Math.abs(d):Math.abs(Math.round((b/a-1)*100))+'%';
  return !d||n==='0%'?'Same as last week':`${d>0?'Up':'Down'} ${n} on last week`;
}
// Share a whole number out so the parts always add back up to it.
const share=(n,ws)=>{const t=add(ws,w=>w),out=ws.map(w=>Math.floor(n*w/t));let r=n-add(out,x=>x);for(let i=0;r>0;i=(i+1)%out.length,r--)out[i]++;return out};

// Places taken per type: near the average, never over what is available, adding up to the total.
const taken=(s,n,seed)=>{const avg=n/add(s,x=>x),out=s.map((x,i)=>Math.max(0,Math.min(x,Math.round(x*(avg+[.07,-.08,.05,-.06,.02][(i+seed)%5])))));let d=n-add(out,x=>x);for(let i=0;d&&i<500;i++){const j=i%s.length,k=Math.sign(d);if(out[j]+k>=0&&out[j]+k<=s[j]){out[j]+=k;d-=k}}return out};

// One measure broken down inside one place: rows of [name, value, label], and the value that fills the bar.
function split(p,k){
  const W=C.words, rows=(l,max)=>({rows:l,max:max??Math.max(...l.map(r=>r[1]))});
  if(k==='rev'){const v=share(p.rev,C.sales.map(s=>s[1]));return rows(C.sales.map((s,i)=>[s[0],v[i],usd(v[i])]))}
  if(k==='left')return rows([['Sales',p.rev,usd(p.rev)],[W.cost,p.cost,usd(p.cost)],['Left over',p.rev-p.cost,usd(p.rev-p.cost)]]);
  if(k==='fill'){const s=share(p.spots,[25,25,20,16,14]),v=taken(s,p.booked,p.i);return rows(C.types.map((n,i)=>[n,pct(v[i],s[i]),`${v[i]} of ${s[i]}`]),100)}
  const v=share(p.ords,[.42,.25,.2,.13]);return rows(C.orders.map((n,i)=>[n,v[i],v[i]]));
}
const GO='<svg class="gt" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const isOpen=(kind,id)=>panel?.kind===kind&&panel.id===id;
// A bar row. No max means the data is not in yet. With a place it is a button that opens that place in the side panel.
function bar(name,parts,label,max,i){
  const inner=`<span>${name}</span><span class="track">${parts.map((v,j)=>`<i class="${parts.length>1&&!j?'a':''}" data-w="${max?v/max*100:0}"></i>`).join('')}</span><span>${max?label:'–'}</span>`;
  return i==null?`<div class="row">${inner}</div>`:`<button type="button" class="row${isOpen('place',i)?' at':''}" data-open="place:${i}" aria-expanded="${isOpen('place',i)}" aria-controls="panel">${inner}${GO}</button>`;
}

function dash(host,has){
  const ps=place<0?P:[P[place]], K=KPI[kpi], ok=has(K.s), where=place<0?'all '+C.many:P[place].name, W=C.words;
  const tiles=Object.entries(KPI).map(([k,o])=>`<button type="button" data-kpi="${k}" aria-pressed="${k===kpi}" class="${pk(o.s)}">${o.name()}<strong>${has(o.s)?o.f(o.of(ps,7)):SK}</strong>${has(o.s)?versus(k,ps):'Waiting for data'}<span class="from">${o.s.map(s=>img(s,SRC.find(x=>x.id===s).name)).join('')}</span></button>`).join('');
  const vals=[...Array(8).keys()].map(d=>K.of(ps,d)), top=kpi==='fill'?100:Math.max(...vals);
  const days=vals.map((v,d)=>`<button type="button" data-day="${d}" class="${d===dayAt?'on':''}" aria-label="${wk(ago(8-d),'long')}: ${ok?K.f(v):'no data yet'}"><i data-h="${ok?v/top*138:0}"></i>${wk(ago(8-d),'short')}</button>`).join('');

  let rows, key='', max;
  if(place>=0){const x=split(P[place],kpi);rows=x.rows.map(([n,v,t])=>bar(n,[v],t,ok&&x.max))}
  else if(kpi==='left'){max=Math.max(...P.map(p=>p.rev));key=`<p class="key"><span class="a">${W.cost}</span><span>Left over</span></p>`;rows=P.map(p=>bar(p.name,[p.cost,p.rev-p.cost],usd(p.rev-p.cost),ok&&max,p.i))}
  else{max=kpi==='fill'?100:Math.max(...P.map(p=>K.of([p],7)));rows=P.map(p=>bar(p.name,[K.of([p],7)],K.f(K.of([p],7)),ok&&max,p.i))}
  const feed=news(), T=todos(), left=T.filter(t=>!isDone(t)).length;
  host.innerHTML=`<div class="chips" role="group" aria-label="Location">${[-1,...P.keys()].map(i=>`<button type="button" data-place="${i}" aria-pressed="${i===place}">${i<0?'All '+C.many:P[i].name}</button>`).join('')}</div>
  <div class="kpi">${tiles}</div>
  <div class="fresh"><div class="hh"><h3>Latest records</h3><p>Yesterday, from every system</p></div>${feed.length?`<ul class="todo">${feed.map(([f,i])=>{const g=has([f[1]]),o=isOpen('new',i);return `<li class="${pk([f[1]])}${o?' at':''}"><button type="button" class="t"${g?` data-open="new:${i}" aria-expanded="${o}" aria-controls="panel"`:' disabled'}>${img(f[1])}<span>${g?`${f[2]}<small>${sys(f[1])}, ${P[f[3]].name}, ${f[0]}</small>`:SK}</span><span>${g?badge(f[5],f[4]):''}</span>${GO}</button></li>`}).join('')}</ul>`:`<p class="none">Nothing new at ${where}.</p>`}</div>
  <div class="two">
    <div class="box${pk(K.s)}"><div class="hh"><h3>${K.name()}, last 8 days</h3><p>${ok?`${wk(ago(8-dayAt),'long')}: ${K.f(vals[dayAt])}`:'Waiting for data'}</p></div><div class="days">${days}</div></div>
    <div class="box${pk(K.s)}"><div class="hh"><h3>${place<0?`${K.name()} by ${C.one}`:`${K.name()} at ${where}`}</h3>${key}</div>${rows.join('')}</div>
  </div>
  <div><div class="hh" style="margin:0"><h3>Needs you today</h3><p>${T.length?left?`${left} to do`:'All done':''}</p></div>
    ${T.length?`<ul class="todo">${T.map(t=>{const d=isDone(t),g=has([t.s]);return `<li class="${pk([t.s])}${isOpen('todo',t.id)?' at':''}"><button type="button" class="t"${g?` data-open="todo:${t.id}" aria-expanded="${isOpen('todo',t.id)}" aria-controls="panel"`:' disabled'}>${img(t.s)}<span>${g?t.title:SK}</span><span class="${d?'ok':''}">${!g?'':d?t.did:'View'}</span>${GO}</button></li>`}).join('')}</ul>`:`<p class="none">Nothing needs you at ${where} today.</p>`}</div>`;
  next(()=>{all('.track i',host).forEach(e=>e.style.width=e.dataset.w+'%');all('.days i',host).forEach(e=>e.style.height=e.dataset.h+'px')});
}
// What was added, newest first, with its place in the list so it can be opened. A system is one of the six, or a name of its own.
const news=()=>C.feed.map((f,i)=>[f,i]).filter(([f])=>place<0||f[3]===place);
const sys=id=>SRC.find(s=>s.id===id)?.name||id;
// To-dos for one place, or for all of them (-1). Done is kept per place, so one done for all is also done in each.
function todos(where=place){
  const here=i=>where<0||i===where, g=C.gaps.filter(x=>here(x[0])), f=C.fails.filter(x=>here(x[0])), low=P.reduce((a,b)=>a.booked/a.spots<b.booked/b.spots?a:b), out=[];
  const keys=(id,l)=>[...new Set(l.map(x=>id+x[0]))], at=l=>[...new Set(l.map(x=>P[x[0]].name))];
  if(g.length)out.push({id:'gap',keys:keys('gap',g),at:at(g),s:'rota',title:`${g.length} ${C.gapText[g.length>1?1:0]}`,items:g.map(x=>[x[1],P[x[0]].name]),btn:C.gapBtn,did:C.gapDone});
  if(f.length)out.push({id:'fail',keys:keys('fail',f),at:at(f),s:'pay',title:`${f.length} ${C.failText[f.length>1?1:0]}, worth ${usd(add(f,x=>x[2]))}`,items:f.map(x=>[`${x[1]}, ${P[x[0]].name}`,usd(x[2])]),btn:f.length>1?`Send ${f.length} payment links`:'Send a payment link',did:f.length>1?'Links sent':'Link sent'});
  const x=C.fixes.filter(x=>here(x[0])&&!x[2]);
  if(x.length)out.push({id:'fix',keys:keys('fix',x),at:at(x),s:'fix',title:x.length>1?`${x.length} repairs have no date yet`:'A repair has no date yet',items:x.map(x=>[x[1],P[x[0]].name]),btn:x.length>1?'Ask for repair dates':'Ask for a repair date',did:x.length>1?'Dates asked for':'Date asked for'});
  if(here(low.i))out.push({id:'low',keys:['low'],at:[low.name],s:'book',title:`${low.name} filled ${pct(low.booked,low.spots)}% of its places, the lowest ${C.one}`,items:[['Places still open',low.spots-low.booked],['Average across all '+C.many,pct(add(P,p=>p.booked),add(P,p=>p.spots))+'%']],btn:C.lowBtn,did:C.lowDone});
  return out;
}
const isDone=t=>t.keys.every(k=>mine().done.has(k));

const items=()=>panel.kind==='place'?P.map(p=>p.i):panel.kind==='new'?news().map(n=>n[1]):todos().map(t=>t.id);
const ready=()=>true;
const doBtn=t=>`<button type="button" class="do${isDone(t)?' un':''}" data-do="${t.keys}">${isDone(t)?'Undo':t.btn}</button>`;
const lines=l=>`<ul class="lines">${l.map(([a,b])=>`<li><span>${a}</span><span>${b}</span></li>`).join('')}</ul>`;
const badge=(ok,t)=>`<span class="badge${ok?' ok':''}">${t}</span>`;
function placePanel(p){
  const W=C.words, T=todos(p.i), n=T.filter(t=>!isDone(t)).length, paid=ready(['pay','rota']);
  const facts=Object.entries(KPI).map(([k,o])=>{const g=ready(o.s);return `<div><dt>${o.name()}</dt><dd>${g?o.f(o.of([p],7)):SK}</dd><dd class="vs">${g?versus(k,[p]):'Waiting for data'}</dd></div>`}).join('');
  const tabs={rev:'Sales',fill:W.booked,orders:'Orders',todo:'To do'};
  let body;
  if(tab==='todo')body=T.length?T.map(t=>`<div class="job">${ready([t.s])?`<div class="jh">${img(t.s)}<b>${t.title}</b></div>${lines(t.items)}${isDone(t)?`<p class="did">${t.did}</p>`:''}${doBtn(t)}`:SK}</div>`).join(''):`<p class="none">Nothing needs you at ${p.name} today.</p>`;
  else{const x=split(p,tab),g=ready(KPI[tab].s);body=x.rows.map(([a,v,t])=>bar(a,[v],t,g&&x.max)).join('')}
  return `<div class="pt"><h2 id="p-title" tabindex="-1">${p.name}</h2>${badge(!n,n?`${n} to do`:'Nothing to do')}</div>
    <dl class="facts">${facts}</dl>
    <div class="went"><h3>Where the sales went</h3><div class="split" aria-hidden="true"><i class="a" style="width:${paid?p.cost/p.rev*100:0}%"></i><i style="width:${paid?100-p.cost/p.rev*100:0}%"></i></div>
      <p class="key"><span class="a">${W.cost} ${paid?usd(p.cost):'–'}</span><span>Left over ${paid?usd(p.rev-p.cost):'–'}</span></p></div>
    <div class="ptabs" role="group" aria-label="More about ${p.name}">${Object.entries(tabs).map(([k,t])=>`<button type="button" data-tab="${k}" aria-pressed="${k===tab}">${t}</button>`).join('')}</div>
    <div class="tabbed">${body}</div>
    ${place<0?`<button type="button" class="link" data-place="${p.i}">Show only ${p.name}</button>`:''}`;
}
// One new record, and every system it reached.
function newPanel(f){
  const icon=id=>SRC.some(s=>s.id===id)?img(id):'<i class="dot"></i>';
  return `<div class="pt"><h2 id="p-title" tabindex="-1">${f[2]}</h2>${badge(f[5],f[4])}</div>
    <dl class="facts"><div><dt>${cap(C.one)}</dt><dd class="sm">${P[f[3]].name}</dd></div><div><dt>Added</dt><dd class="sm">Yesterday, ${f[0]}</dd></div></dl>
    <div><h3>Where it went</h3><ol class="path">${[[f[1],'Added here, once'],...f[6]].map(([id,t],i)=>`<li style="--i:${i}">${icon(id)}<span><b>${sys(id)}</b>${t}</span></li>`).join('')}</ol></div>`;
}
function todoPanel(t){
  const d=isDone(t), s=SRC.find(x=>x.id===t.s);
  return `<div class="pt"><h2 id="p-title" tabindex="-1">${t.title}</h2>${badge(d,d?t.did:'To do')}</div>
    <dl class="facts"><div><dt>Found in</dt><dd class="sm">${img(t.s)}${s.name}</dd></div><div><dt>${cap(t.at.length>1?C.many:C.one)}</dt><dd class="sm">${t.at.join(', ')}</dd></div></dl>
    ${lines(t.items)}${doBtn(t)}`;
}
function choose(id){
  pick=id; all('[data-src]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.src===id)); paint();
}
function side(){
  $('conns').innerHTML=SRC.map(s=>`<button type="button" class="conn" data-src="${s.id}" aria-pressed="${pick===s.id}">${img(s.id)}<span>${s.name}${s.eg}<small>${s.n} ${s.unit}</small></span><i title="Connected"></i></button>`).join('');
}

function drawPanel(){
  const el=$('panel'), ids=panel?items():[], n=panel?ids.indexOf(panel.id):-1, open=!el.hidden;
  if(n<0)panel=null;
  el.hidden=!panel; $('main').classList.toggle('paneled',!!panel);
  if(!panel){el.dataset.now='';return}
  const now=panel.kind+panel.id, body=$('p-body'), y=body.scrollTop, moved=el.dataset.now!==now;
  $('p-count').textContent=`${panel.kind==='place'?cap(C.one):panel.kind==='new'?'Record':'To do'} ${n+1} of ${ids.length}`;
  all('[data-step]',el).forEach(b=>b.disabled=ids.length<2);
  body.innerHTML=panel.kind==='place'?placePanel(P[panel.id]):panel.kind==='new'?newPanel(C.feed[panel.id]):todoPanel(todos().find(t=>t.id===panel.id));
  body.scrollTop=moved?0:y; el.dataset.now=now;
  next(()=>all('.track i',body).forEach(e=>e.style.width=e.dataset.w+'%'));
}
const opener=()=>panel&&$('full').querySelector(`[data-open="${panel.kind}:${panel.id}"]`);
// Keep the item the panel is about in view: under the pinned header, and above the sheet on a phone.
function reveal(){
  const e=opener(); if(!e)return;
  const r=e.getBoundingClientRect(), top=$('head').offsetHeight+8, end=innerWidth<=640?innerHeight-$('panel').offsetHeight:innerHeight;
  if(r.top<top||r.bottom>end-8)scrollBy({top:r.top-Math.max(top,(top+end-r.height)/2),behavior:still?'auto':'smooth'});
}
function openPanel(kind,id){
  const was=panel; if(was&&was.kind===kind&&was.id===id)return closePanel();
  if(!was)tab='rev'; panel={kind,id}; paint(); reveal();
  (was?opener():$('p-title'))?.focus({preventScroll:true});
}
function closePanel(){const e=opener(); if(!panel)return; const at=`[data-open="${panel.kind}:${panel.id}"]`; panel=null; paint(); if(e)$('full').querySelector(at)?.focus({preventScroll:true})}
function step(by){const l=items(); panel.id=l[(l.indexOf(panel.id)+by+l.length)%l.length]; paint(); reveal()}

const yes=()=>true;
function paint(){
  $('d-title').textContent=place<0?`Yesterday at all ${P.length} ${C.many}`:`Yesterday at ${P[place].name}`;
  dash($('full'),yes); drawPanel();
}
function show(id){
  load(id); place=-1; kpi='rev'; dayAt=7; pick=''; panel=null;
  $('d-sub').textContent=ago(1).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+'. Ready at 6:00 am from six systems. Press any number to look closer.';
  $('m-add').textContent=C.person==='event booking'?'New booking':'New '+C.person;
  $('m-sync').href=$('sync').href=`${home}demo/#${id}-sync`; $('m-add').href=`${home}demo/#${id}-add`;
  side(); paint();
}
root.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel)closePanel()});
root.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return; const d=b.dataset, area=b.closest('#full,#panel');
  if(d.src!=null)return choose(pick===d.src?'':d.src);
  if(!area)return;
  if(d.open){const [kind,id]=d.open.split(':');return openPanel(kind,kind==='todo'?id:+id)}
  if(d.close!=null)return closePanel();
  if(d.step)return step(+d.step);
  if(d.place!=null){place=+d.place;dayAt=7;panel=null;paint();return $('full').querySelector(`.chips [data-place="${place}"]`)?.focus({preventScroll:true})}
  if(d.kpi){kpi=d.kpi;dayAt=7} else if(d.day!=null)dayAt=+d.day; else if(d.tab)tab=d.tab;
  else if(d.do){const s=mine().done,k=d.do.split(','),undo=k.every(x=>s.has(x));k.forEach(x=>undo?s.delete(x):s.add(x))} else return;
  const again=Object.keys(d).filter(k=>['kpi','day','tab','do'].includes(k)).map(k=>`[data-${k}="${d[k]}"]`)[0];
  paint(); area.querySelector(again)?.focus({preventScroll:true});
});
root.addEventListener('pointerover',e=>{const b=e.target.closest('.days button');if(!b||e.pointerType==='touch'||+b.dataset.day===dayAt)return;
  dayAt=+b.dataset.day;const box=b.closest('.box'),v=b.getAttribute('aria-label');box.querySelector('.hh p').textContent=v;all('.days button',box).forEach(x=>x.classList.toggle('on',x===b))});
$('client').innerHTML=Object.entries(CLIENTS).map(([k,c])=>`<option value="${k}">${c.tab}</option>`).join('');
// Another business is a different height: go back to the top of its dashboard, or a phone lands in the next section.
const toTop=()=>{const y=el.getBoundingClientRect().top;if(y<0)scrollTo({top:scrollY+y,behavior:'instant'})};
$('client').onchange=e=>{show(e.target.value);toTop();requestAnimationFrame(toTop)};
show('gyms');
}
