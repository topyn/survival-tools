/*
 * next-step.js — shared by every tool on tools.survivalstorehouse.com
 *
 * 1. SSNext.guide(key)  → { title, url } of a wiki guide. Every wiki address lives here,
 *                         so if a wiki page is renamed, this is the only place to fix.
 * 2. SSNext.show(id, o) → fills <div id="..."> with the "What next?" panel. The order never
 *                         changes: what you learned, guides, the app, next tool, then gear.
 * 3. SSNext.done(tool) / SSNext.tried() → which tools this person has used.
 *                         Kept in this browser only. Nothing is sent anywhere.
 */
window.SSNext = (function () {
  var WIKI = 'https://wiki.survivalstorehouse.com/wiki/';
  var GUIDES = {
    warnings:  ['Australian warning systems', 'Australian_Warning_Systems'],
    bushfire:  ['Bushfire survival', 'Bushfire_Survival'],
    smoke:     ['Bushfire smoke and air quality', 'Bushfire_Smoke_and_Air_Quality_Protection'],
    leave:     ['Planning to leave home', 'Home_Evacuation_Planning'],
    cyclone:   ['Getting ready for cyclones', 'Cyclone_Preparedness_for_Australians'],
    flood:     ['Dangers of flood water', 'Dangers_of_Flood_Water'],
    floodDrive:['Driving through floodwater', 'Driving_Through_Floodwater_Vehicle_Safety_in_Australia'],
    floodRisk: ['How to check your flood risk', 'How_to_Check_your_Flood_Risk_in_Australia'],
    heat:      ['Getting ready for heatwaves', 'Heatwave_Preparedness_Australia'],
    power:     ['Preparing for a power outage', 'Preparing_for_a_Power_Outage'],
    lighting:  ['Power and lighting', 'Power_and_Lighting'],
    meds:      ['Managing medications', 'Managing_Medications_in_Emergencies'],
    water:     ['Storing water at home', 'Emergency_Water_Storage_for_Australian_Homes'],
    waterClean:['Making water safe', 'Water_Purification_and_Storage'],
    food:      ['Planning emergency food', 'Emergency_Ration_Planning'],
    firstAid:  ['First aid basics', 'First_Aid_Basics'],
    comms:     ['When phone networks fail', 'Emergency_Communications_When_Networks_Fail'],
    radio:     ['Hand-crank radios', 'Hand_Crank_Radios_in_Emergency_Preparedness'],
    documents: ['Keeping copies of documents', 'Offline_Preparedness_%26_Data_Storage'],
    pets:      ['Pets in an emergency', 'Pets'],
    family:    ['Planning for family members', 'Family_and_Dependents_Emergency_Planning'],
    seniors:   ['Planning for older Australians', 'Seniors_Preparedness_%E2%80%94_Emergency_Planning_for_Older_Australians'],
    hours72:   ['The 72-hour rule', 'The_72_Hour_Rule'],
    vehicle:   ['Getting your car ready', 'Vehicle_Preparedness'],
    supply:    ['Preparing for shortages', 'Preparing_for_Supply_Chain_Disruptions_and_Shortages'],
    budget:    ['Prepping on a budget', 'Prepping_On_a_Budget'],
    research:  ['What the research says', 'What_the_Research_Says_About_Survival_in_Australian_Disasters'],
    gloves:    ['Work gloves for clean-up', 'Tough_Work_Gloves_in_Disaster_Cleanup']
  };

  function guide(key) {
    var g = GUIDES[key];
    return g ? { title: g[0], url: WIKI + g[1] } : null;
  }
  function link(url, text) {
    var away = /^https?:/.test(url);
    return '<a href="' + url + '"' + (away ? ' target="_blank" rel="noopener"' : '') + '>' + text + '</a>';
  }
  function guideLink(key, text) {
    var g = guide(key);
    return g ? link(g.url, text || g.title) : '';
  }

  var css = '.ssn{margin:28px auto;padding:20px 22px;max-width:760px;box-sizing:border-box;text-align:left;' +
    'background:#14291d;border:1px solid rgba(116,207,163,.35);border-radius:10px;color:#e3ebe4;font-size:15px;line-height:1.6}' +
    '.ssn h2{margin:0 0 8px;font-size:20px;line-height:1.3;color:#fff}' +
    '.ssn p{margin:0 0 12px}.ssn dl{margin:0}.ssn dt{font-weight:600;color:#fff}.ssn dd{margin:0 0 12px}' +
    '.ssn dd:last-child{margin-bottom:0}.ssn a{color:#74cfa3;text-decoration:underline;text-underline-offset:3px}' +
    '.ssn a:focus-visible{outline:2px solid #f5954f;outline-offset:2px}.ssn ul{margin:2px 0 0;padding-left:20px}.ssn li{padding:3px 0}' +
    '@media print{.ssn{display:none!important}}';

  function show(id, o) {
    var el = document.getElementById(id);
    if (!el) return;
    if (!document.getElementById('ssn-css')) {
      var s = document.createElement('style');
      s.id = 'ssn-css'; s.textContent = css;
      document.head.appendChild(s);
    }
    var keys = (o.guides || []).filter(function (k, i, a) { return GUIDES[k] && a.indexOf(k) === i; }).slice(0, 4);
    el.className = 'ssn';
    el.innerHTML = '<h2>What next?</h2>' + (o.learned ? '<p>' + o.learned + '</p>' : '') + '<dl>' +
      (keys.length ? '<dt>Read more, free</dt><dd><ul>' + keys.map(function (k) { return '<li>' + guideLink(k) + '</li>'; }).join('') + '</ul></dd>' : '') +
      '<dt>Keep it for when the network is down</dt><dd>' + link('https://survivalstorehouse.com.au/app', 'Our app') + ' saves these guides to your phone. It’s a one&#8209;off purchase.</dd>' +
      (o.next ? '<dt>Try this next</dt><dd>' + link(o.next[0], o.next[1]) + ' ' + (o.next[2] || '') + '</dd>' : '') +
      (o.gear ? '<dt>If you still need gear</dt><dd>' + o.gear + '</dd>' : '') + '</dl>';
  }

  var SHOP = 'https://survivalstorehouse.com.au/product/';
  var gear = {
    tin:      link(SHOP + 'tactical-tin-plus', 'Tactical Tin'),
    ready:    link(SHOP + 'the-ready-kit', 'Ready Kit'),
    box:      link(SHOP + 'battle-box-long-term-survival-kit-in-authentic-military-ammo', 'Battle Box'),
    biscuits: link(SHOP + '24-pack-high-energy-biscuits-2045-expiry-date', 'long-life biscuits'),
    taster:   link(SHOP + 'survival-biscuit-taster', 'biscuit taster')
  };

  function read(key) { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; } }
  function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  function done(tool) { var d = read('ss_done'); if (!d[tool]) { d[tool] = new Date().toISOString().slice(0, 10); write('ss_done', d); } }
  function tried() {
    var d = read('ss_done'), ticks = read('ss_checklist');
    if (Object.keys(read('ss_completed')).length) d.scenario = d.scenario || true;
    if (Object.keys(ticks).some(function (k) { return ticks[k]; })) d.checklist = d.checklist || true;
    return d;
  }

  return { guide: guide, guideLink: guideLink, show: show, gear: gear, read: read, write: write, done: done, tried: tried };
})();
