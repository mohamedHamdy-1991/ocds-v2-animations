'use strict';
const sources = {
  health: 'Leeds Director of Public Health Annual Report 2025, printed pages 20–21.',
  housing: 'Leeds Director of Public Health Annual Report 2025, printed pages 36–37. Groups can overlap, and each percentage has its own denominator.'
};
const scenes = {
  voices: {title:'Heat has a human face.', steps:[
    ['Same evening, different homes','A parent tries to settle a child. An older resident looks for a cooler place to sit.'],
    ['Still awake','A parent stays beside the bed while the child turns the pillow over.'],
    ['Waiting for the room to cool','An older resident sits near the window with a glass of water.'],
    ['A change of routine','A resident waits until later to open the window, when it feels cooler outdoors.']
  ]},
  fabric: {title:'The city is part of the problem.', steps:[
    ['Buildings','A street with closely spaced buildings can behave differently from one with gardens and wider spaces.'],
    ['Trees and ground cover','Trees cast shade. Open ground, paving and grass change what happens to heat at street level.'],
    ['Similar surroundings','The study combines mapped features to group places with similar surroundings. The native ArcGIS map carries the actual Leeds layers and colours.']
  ]},
  homes: {title:'Now count the homes.', steps:[
    ['Leeds overall','The public-health report says 26% of Leeds residents live in terraced homes.'],
    ['Most deprived Leeds wards','The report gives 41% for residents in the most deprived wards.'],
    ['Local authority or housing association homes','The report gives 52% for residents in this housing group.']
  ]},
  population: {title:'Behind every door, a different person.', steps:[
    ['People registered with a Leeds GP','Think of the marks as 100 people on a Leeds GP register in 2021.'],
    ['Two in five','The report says two in five had at least one long-term condition. The coloured marks show that proportion.']
  ]},
  measure: {title:'How do we measure the invisible?', flow:['Outdoor sensor','Quality checks','Reference comparison','Local adjustment'], steps:[
    ['Measure','Outdoor sensors record the air temperature near the places where they were installed.'],
    ['Check','The study checks observations before comparing them.'],
    ['Compare','A reference helps the study identify how local conditions differ.'],
    ['Adjust','The study uses supported differences to adjust the weather input. Explore coverage in the native sensor map.']
  ]},
  weather: {title:'What weather should a home be tested with?', flow:['Hourly weather','Leeds adjustment','Same model home'], steps:[
    ['Start with a test summer','A weather file tells the computer what the outdoor weather is doing hour by hour.'],
    ['Bring in local evidence','Where the study supports it, the local adjustment changes the weather supplied to the model.'],
    ['Keep the house fixed','The computer can compare the same home using the standard and locally adjusted weather inputs.']
  ]},
  results: {title:'The same house. A different result.', steps:[
    ['Read the room','The study asks how many night-time hours a modelled bedroom spends above a specified temperature.'],
    ['Compare the weather inputs','Keep the home and assessment assumptions fixed and compare its two modelled results. See the paired figures in the StoryMap.']
  ]}
};
const order = Object.keys(scenes);
const params = new URLSearchParams(location.search);
const initial = params.get('embed');
const selected = Object.hasOwn(scenes, initial) ? [initial] : order;
if (selected.length === 1) document.body.classList.add('embed');
const main = document.getElementById('story');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function makeStage(key) {
  const stage = element('div', '', 'stage');
  stage.setAttribute('aria-hidden', 'true');
  if (key === 'voices') {
    stage.classList.add('people');
    for (let index = 0; index < 3; index++) {
      const person = element('div', '', 'person');
      person.dataset.person = index;
      stage.append(person);
    }
    stage.append(element('div', '', 'walker'));
  } else if (key === 'homes' || key === 'population') {
    stage.classList.add('dots');
    const field = element('div', '', 'marks');
    for (let index = 0; index < 100; index++) field.append(element('i', '', 'mark'));
    stage.append(field);
  } else if (scenes[key].flow) {
    stage.classList.add('sequence');
    if (key === 'weather') {
      const researcher = element('img', '', 'researcher');
      researcher.alt = '';
      researcher.src = 'assets/researcher.png';
      stage.append(researcher);
    }
    scenes[key].flow.forEach(label => stage.append(element('span', label)));
  } else {
    const image = element('img');
    image.alt = '';
    image.src = key === 'results' ? 'assets/cutaway.png' : 'assets/houses.png';
    stage.append(image);
  }
  return stage;
}

function paintStage(key, stage, index) {
  if (key === 'voices') {
    const featured = index - 1;
    Array.from(stage.querySelectorAll('.person')).forEach((person, i) => {
      person.classList.toggle('featured', i === featured);
      const position = featured < 0 ? [22, 50, 78][i] : i === featured ? 50 : i < featured ? 13 : 88;
      person.style.setProperty('--left', position + '%');
    });
    const walker = stage.querySelector('.walker');
    if (stage.walkTimer) clearInterval(stage.walkTimer);
    if (stage.walkEnd) clearTimeout(stage.walkEnd);
    walker.classList.remove('crossing');
    if (index > 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      walker.offsetWidth;
      walker.classList.add('crossing');
      let frame = 0;
      stage.walkTimer = setInterval(() => {
        walker.style.backgroundPosition = ((frame % 3) * 50) + '% ' + (frame < 3 ? 0 : 100) + '%';
        frame = (frame + 1) % 6;
      }, 110);
      stage.walkEnd = setTimeout(() => clearInterval(stage.walkTimer), 1250);
    }

  } else if (key === 'homes' || key === 'population') {
    const count = key === 'homes' ? [26, 41, 52][index] : index ? 40 : 0;
    Array.from(stage.firstChild.children).forEach((mark, i) => {
      const active = i < count;
      const grouped = index > 0 && count > 0;
      const rank = active ? i : i - count;
      const x = grouped ? (active ? 7 : 57) + (rank % 8) * 5 : 6 + (i % 10) * 9.5;
      const y = grouped ? 10 + Math.floor(rank / 8) * 10 : 7 + Math.floor(i / 10) * 9.5;
      mark.style.setProperty('--x', x + '%');
      mark.style.setProperty('--y', y + '%');
      mark.classList.toggle('active', active);
    });
  } else if (scenes[key].flow) {
    Array.from(stage.querySelectorAll('span')).forEach((label, i) => label.classList.toggle('current', i === index));
  }
}

function addHouseTable(section) {
  const table = element('table');
  table.innerHTML = '<caption>Residents living in terraced homes</caption><thead><tr><th scope="col">Resident group</th><th scope="col">Share reported</th></tr></thead><tbody><tr><th scope="row">All Leeds</th><td>26%</td></tr><tr><th scope="row">Most deprived Leeds wards</th><td>41%</td></tr><tr><th scope="row">Local authority or housing association homes</th><td>52%</td></tr></tbody>';
  section.append(table);
}

for (const key of selected) {
  const {title, steps} = scenes[key];
  const section = element('section');
  section.id = key;
  const heading = element('h2', title);
  const stage = makeStage(key);
  const status = element('div');
  status.setAttribute('aria-live', 'polite');
  const currentHeading = element('h3');
  const currentText = element('p');
  status.append(currentHeading, currentText);
  const controls = element('div', '', 'controls');
  const back = element('button', 'Back');
  const next = element('button', 'Next');
  const restart = element('button', 'Start again');
  const counter = element('span', '', 'counter');
  controls.append(back, next, restart, counter);
  section.append(heading, stage, controls, status);
  if (key === 'voices') section.append(element('p', 'Illustrated fictional scenes.', 'source'));
  if (key === 'homes') {
    addHouseTable(section);
    section.append(element('p', 'Each dot represents one percentage point of the selected group. ' + sources.housing, 'source'));
  }
  if (key === 'population') section.append(element('p', '40 of 100 marks illustrate the reported proportion. ' + sources.health, 'source'));
  main.append(section);
  const requested = Number.parseInt(params.get('scene'), 10);
  let index = initial === key && Number.isFinite(requested) ? Math.min(Math.max(requested - 1, 0), steps.length - 1) : 0;
  function update() {
    paintStage(key, stage, index);
    [currentHeading.textContent, currentText.textContent] = steps[index];
    counter.textContent = (index + 1) + ' / ' + steps.length;
    back.disabled = index === 0;
    next.disabled = index === steps.length - 1;
  }
  back.addEventListener('click', () => { if (index > 0) index--; update(); if (back.disabled) next.focus(); });
  next.addEventListener('click', () => { if (index < steps.length - 1) index++; update(); if (next.disabled) back.focus(); });
  restart.addEventListener('click', () => { index = 0; update(); });
  update();
}
