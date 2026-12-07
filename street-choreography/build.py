"""Build the white StoryMap review with public context and original artwork."""
from html import escape
import json
import re
from pathlib import Path

folder = Path(__file__).resolve().parent
root = folder.parent
base = (root / 'One City Different Summers V2 - Crowd and Weather.html').read_text()
age_data = (root / 'site/age-data.json').read_text()
population = (folder / 'population-renderer.js').read_text().replace('AGE_DATA', age_data.strip(), 1)
start = base.index('function population(')
end = base.index("const outline=", start)
base = base[:start] + population + '\n' + base[end:]
base = base.replace(
    'Each illustrated person represents 5,000 synthetic residents, not a real individual.',
    'One full figure represents 5,000 usual residents. A faded figure represents the remainder in an age band.'
)
base = base.replace(
    'Demo age population; GP-register proportion from Leeds DPH 2025 pp. 20–21. Denominators separate.',
    'ONS Census 2021, TS007, Leeds local authority. GP-register proportion from the Leeds Director of Public Health report 2025, pp. 20–21.'
)
base = base.replace(
    "title:'The same house. A different result.',lead:'Now return to the bedroom. Compare how alternative weather inputs affect simulated indoor temperatures and overheating indicators.'",
    "title:'Walk past eight Leeds homes.',lead:'Follow the street and see a feature that can affect heat in each kind of home.'"
)
base = base.replace('The same house. A different result.', 'Walk past eight Leeds homes.')
base = re.sub(r",results:\[.*?\](?=\};)", "", base, count=1)
base = re.sub(r"native:'Full-width embed \+ native charts of the final campaign.*?\]\]}", "native:'Scroll-driven street scene',steps:[['Walk past eight Leeds homes','See how the form of a home can affect indoor heat.']]}", base, count=1)
start = base.index('function results(')
end = base.index('function extras(',start)
base = base[:start] + 'function results(){}\n' + base[end:]
base = base.replace('</head>', '<link rel="stylesheet" href="street-choreography/street.css"><style>#results .scrolly[hidden]{display:none!important}</style></head>',1)

homes = [
    ('Back-to-back terrace','Shared walls',3,'A back-to-back home shares a rear wall with another property. Windows may face just one way, leaving fewer routes for air to move through.'),
    ('Mid-terrace','In the middle',0,'Neighbours share both side walls. The front and back windows can make a difference to how air moves through the house.'),
    ('End-terrace','At the end',5,'A wall at the end of a terrace is exposed to the weather. Its orientation affects when it receives sun and how much wind reaches the house.'),
    ('Semi-detached','A shared side',1,'This house shares one wall with a neighbour. The direction of the exposed walls and the shade over the windows affect how much heat enters.'),
    ('Compact detached','Open on every side',7,'All sides face outside. How warm it gets indoors depends in part on which rooms catch the sun and whether there is a way for cooler air to pass through.'),
    ('Bungalow','Rooms under the roof',2,'All the rooms sit on one floor beneath the roof. Roof construction and loft insulation can affect how much heat reaches the rooms below.'),
    ('Low-rise flat','Homes stacked',6,'A middle-floor flat has homes above and below. Shading, how far its windows open and where those windows face can affect indoor heat.'),
    ('High-rise flat','Higher above the street',11,'A higher-floor flat can receive more sun or wind. Window opening limits and ventilation matter when residents want to let cooler air in.')
]
cards = ''.join(
    f'<div class="street-beat" data-home="{escape(title)}" data-era="{escape(label)}" data-resident="{person}">'
    f'<article><small>{label}</small><h3>{title}</h3><p>{copy}</p></article></div>'
    for title,label,person,copy in homes
)
scene = f'''
<div class="street-walk">
  <div class="street-pin" aria-hidden="true"><div class="street-watermark"></div>
    <canvas class="street-canvas"></canvas><div class="street-current"></div>
  </div>
  <div class="street-steps">{cards}</div>
  <p class="street-note">Illustrated homes and fictional residents. These features can influence indoor heat. Conditions vary from home to home.</p>
</div>
'''
public_gallery = '''
<div class="street-walk street-inline-note">
<h3>From a home to a computer model</h3>
<p>Browse three illustrations of the modelling process.</p>
<div class="simulation-rail" tabindex="0" role="region" aria-label="Browsable illustrations of the modelling process">
<figure><img src="site/assets/researcher.png" alt="A researcher beside a small house model and a laptop"><figcaption>Start with a model of the home.</figcaption></figure>
<figure><img src="site/assets/weather/file.png" alt="An illustrated weather folder and clock"><figcaption>Give the model an hourly weather file.</figcaption></figure>
<figure><img src="site/assets/weather/simulation.png" alt="Two weather folders beside the same bungalow model"><figcaption>Use a different weather input to test the same home again.</figcaption></figure>
</div>
</div>
'''
public_gallery=public_gallery.replace('class="street-walk street-inline-note"', 'class="street-inline-note public-simulation"')
gallery_css = '''.public-simulation{max-width:1180px;margin:1rem auto;padding:0 1rem}.simulation-rail{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(260px,46%);gap:1rem;overflow-x:auto;scroll-snap-type:x proximity;padding:.4rem .2rem 1rem}.simulation-rail figure{margin:0;scroll-snap-align:start}.simulation-rail img{width:100%;height:clamp(180px,28vw,320px);object-fit:contain;display:block}.simulation-rail figcaption{font:.9rem/1.5 system-ui,sans-serif}.simulation-rail:focus-visible{outline:2px solid #1846a3}@media(max-width:600px){.simulation-rail{grid-auto-columns:85%}}'''
base = base.replace('</head>','<style>'+gallery_css+'</style></head>',1)
content = json.dumps(scene+public_gallery).replace('<',r'\u003c')
addon = '''
<script>
(() => {
 const section=document.getElementById('results');
 section.querySelector('.scrolly').hidden=true;
 section.querySelectorAll('.v2-art').forEach(el=>el.remove());
 section.insertAdjacentHTML('beforeend',STREET_CONTENT);
 const pop=document.querySelector('#population .source');
 if(pop)pop.innerHTML='<b>Public data</b> · <a href="https://www.nomisweb.co.uk/datasets/c2021ts007">ONS Census 2021, TS007</a>. GP-register proportion from Leeds DPH 2025, pp. 20–21.';
})();
</script>
<script src="street-choreography/street.js"></script>
'''.replace('STREET_CONTENT',content)
base = base.replace('</body>',addon+'</body>',1)
(root/'One City Different Summers V2 - People and Eight Homes.html').write_text(base)
(folder/'walk.html').write_text('''<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Walk past eight Leeds homes</title><link rel="stylesheet" href="street.css"><style>body{margin:0;background:#fff}h1{font:500 clamp(2rem,6vw,4rem) Georgia,serif;margin:1rem}</style><h1>Walk past eight Leeds homes</h1>'''+scene+'<script src="street.js"></script></html>')
