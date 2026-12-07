const ageArtwork = new Image();
ageArtwork.src = 'site/assets/crowd.png';
const exactAge = AGE_DATA;
const ageColours = ['#b36e25','#a76a26','#1846a3','#526e94','#b63825','#644d88'];
const ageSprites = [[10,3],[5,10],[0,1,4,7,9],[0,1,4,6,7,9],[2,4,8,11],[2,8,11]];
const censusMarks = [];
for (const [k, band] of exactAge.bands.entries()) {
  const weight = band.count / 5000;
  for (let i = 0; i < Math.ceil(weight); i++) {
    censusMarks.push({id:censusMarks.length,k,weight:Math.min(1,weight-i),art:ageSprites[k][i%ageSprites[k].length]});
  }
}
shuffle(censusMarks,rng(921));
const gpMarks = Array.from({length:100},(_,i)=>({id:1000+i,k:Number(i<40),art:(i*7)%12,weight:1}));

function population(stage) {
  const id='population';
  const [,ctx]=canvas(id);
  const isGp=stage===3;
  const isStack=stage===1||stage===2;
  const marks=isGp?gpMarks:censusMarks;
  const target=isStack?grouped(marks,'k',6,23,38,854,386,6):pack(marks,isGp?20:24,25,76,850,350);
  for (const d of target) {
    if (isStack) d.y=425-(425-d.y)*1.65;
    d.r=isStack?30:isGp?36:33;
    d.c=isGp?(d.d.k?C.hot:C.grey):stage===0||stage===2&&![0,4,5].includes(d.d.k)?C.grey:ageColours[d.d.k];
  }
  animate(id,target,pos=>{
    clear(ctx);
    if (isStack) {
      exactAge.bands.forEach((band,i)=>{
        const left=23+i*854/6;
        line(ctx,left,49,left,430,C.line);
        text(ctx,band.label,left+854/12,450,17,C.ink,'center','bold');
        text(ctx,fmt(band.count),left+854/12,472,13,C.muted,'center');
      });
    } else {
      text(ctx,isGp?'40 of 100':fmt(exactAge.total),25,53,38,isGp?C.hot:C.ink,'left','normal','Georgia');
      text(ctx,isGp?'2021 Leeds GP register':'Census 2021 · Leeds usual residents',875,49,15,C.muted,'right');
    }
    if (ageArtwork.complete && ageArtwork.naturalWidth) {
      const sw=ageArtwork.naturalWidth/4,sh=ageArtwork.naturalHeight/3;
      for (const d of pos) {
        const image=d.d.art, muted=d.c===C.grey;
        ctx.save();
        ctx.globalAlpha=d.d.weight*(muted?.7:1);
        ctx.filter=muted?'grayscale(1)':isGp?'sepia(.62) saturate(1.8)':'none';
        ctx.drawImage(ageArtwork,(image%4)*sw,Math.floor(image/4)*sh,sw,sh,d.x-d.r/2,d.y-d.r/2,d.r,d.r);
        ctx.restore();
      }
    }
    if(stage===4) text(ctx,'Heat exposure and the ability to adapt vary between people.',450,467,14,C.muted,'center');
  });
  const key=isGp?[['At least one long-term condition',C.hot],['Other registered people',C.grey]]:
    stage===0?[['One full figure represents 5,000 residents',C.grey]]:
    stage===2?[['Children under five and people aged 65+',C.hot],['Other ages',C.grey]]:
    [['One full figure represents 5,000 residents',C.cool]];
  legend(id,key);
  alt(id,isGp?[['People on a Leeds GP register','Out of 100'],['At least one long-term condition',40],['Other registered people',60]]:
    [['Age band','Usual residents'],...exactAge.bands.map(b=>[b.label,fmt(b.count)])]);
}
ageArtwork.addEventListener('load',()=>{
  if(states.population?.stage>=0 && !document.getElementById('population').hidden) population(states.population.stage);
});
