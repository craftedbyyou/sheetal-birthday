const canvas = document.getElementById('stars');
const ctx = canvas.getContext('2d');
let stars = [];
function resizeStars(){
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  canvas.style.width = `${innerWidth}px`; canvas.style.height = `${innerHeight}px`;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  stars = Array.from({length: Math.min(110, Math.floor(innerWidth / 11))}, () => ({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:.5+Math.random()*1.2,a:.18+Math.random()*.55,s:.003+Math.random()*.012}));
}
function drawStars(){
  ctx.clearRect(0,0,innerWidth,innerHeight);
  stars.forEach(star=>{star.a += star.s; if(star.a > .8 || star.a < .12) star.s *= -1; ctx.beginPath();ctx.arc(star.x,star.y,star.r,0,Math.PI*2);ctx.fillStyle=`rgba(255,231,218,${star.a})`;ctx.fill();});
  requestAnimationFrame(drawStars);
}
resizeStars(); drawStars(); addEventListener('resize',resizeStars);

// Draw a winding road through the page with destination markers.
const roadmap = document.getElementById('roadmap');
const routeLayer = document.getElementById('routeLayer');
const scrollMarker = document.getElementById('scrollMarker');
let roadPath = null;
let routeStartY = 0;
let routeEndY = 1;
const routeStops = [
  ['OPEN ROAD', '#home'],
  ['MEMORY MILE', '#memories'],
  ['CREATOR CITY', '#creator'],
  ['DREAMS AHEAD', '#letter'],
  ['WISH POINT', '#surprise']
];
const svgNode = (tag, attributes = {}) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
};
function buildRoadmap(){
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.scrollHeight;
  roadmap.setAttribute('viewBox', `0 0 ${width} ${height}`);
  roadmap.setAttribute('width', width);
  roadmap.setAttribute('height', height);
  roadmap.style.height = `${height}px`;
  routeLayer.replaceChildren();
  const edge = Math.min(125, width * .19);
  const points = routeStops.map(([, selector], index) => {
    const section = document.querySelector(selector);
    const y = section ? section.offsetTop + section.offsetHeight * .48 : height * (index / (routeStops.length - 1));
    const x = index % 2 === 0 ? width - edge : edge;
    return { x, y };
  });
  routeStartY = points[0].y;
  routeEndY = points[points.length - 1].y;
  const pathParts = [`M ${points[0].x} ${points[0].y}`];
  for(let i=0;i<points.length-1;i++){
    const a = points[i], b = points[i+1], bend = (b.y-a.y)*.42;
    pathParts.push(`C ${a.x} ${a.y+bend}, ${b.x} ${b.y-bend}, ${b.x} ${b.y}`);
  }
  const pathData = pathParts.join(' ');
  routeLayer.append(svgNode('path',{d:pathData,class:'road-shadow'}));
  routeLayer.append(svgNode('path',{d:pathData,class:'road-edge'}));
  roadPath = svgNode('path',{d:pathData,class:'road-center'});
  routeLayer.append(roadPath);

  points.forEach((point,index)=>{
    const stop = svgNode('g',{class:'route-stop',transform:`translate(${point.x} ${point.y})`});
    stop.append(svgNode('circle',{class:'stop-halo',cx:0,cy:0,r:13}));
    stop.append(svgNode('circle',{class:'stop-dot',cx:0,cy:0,r:4}));
    const onLeft = point.x < width/2;
    const labelWidth = Math.min(137, width*.37);
    const labelX = onLeft ? 19 : -labelWidth-19;
    stop.append(svgNode('rect',{class:'stop-label-bg',x:labelX,y:-11,width:labelWidth,height:22,rx:11}));
    const label = svgNode('text',{class:'stop-label',x:labelX+10,y:4});
    label.textContent = `${String(index+1).padStart(2,'0')}  ·  ${routeStops[index][0]}`;
    stop.append(label);
    routeLayer.append(stop);
  });
  moveMarkerWithScroll();
}
function moveMarkerWithScroll(){
  if(!roadPath) return;
  const visibleCenter = scrollY + innerHeight*.52;
  const progress = Math.max(0,Math.min(1,(visibleCenter-routeStartY)/(routeEndY-routeStartY || 1)));
  const totalLength = roadPath.getTotalLength();
  const distance = totalLength*progress;
  const point = roadPath.getPointAtLength(distance);
  const next = roadPath.getPointAtLength(Math.min(totalLength,distance+3));
  const angle = Math.atan2(next.y-point.y,next.x-point.x)*180/Math.PI;
  scrollMarker.setAttribute('transform',`translate(${point.x} ${point.y}) rotate(${angle})`);
}
let markerScrollTicking = false;
addEventListener('scroll',()=>{
  if(!markerScrollTicking){requestAnimationFrame(()=>{moveMarkerWithScroll();markerScrollTicking=false;});markerScrollTicking=true;}
},{passive:true});
addEventListener('resize',buildRoadmap,{passive:true});
if('ResizeObserver' in window) new ResizeObserver(buildRoadmap).observe(document.querySelector('main'));
window.addEventListener('load',buildRoadmap,{once:true});
document.fonts?.ready.then(buildRoadmap);
buildRoadmap();

const dialog = document.getElementById('surpriseDialog');
const specialMessage = document.getElementById('specialMessage');
const closeMessage = document.getElementById('closeMessage');

document.getElementById('openSurprise').addEventListener('click', () => {
  specialMessage.classList.add('show');
});

closeMessage.addEventListener('click', () => {
  specialMessage.classList.remove('show');
});

specialMessage.addEventListener('click', (event) => {
  if (event.target === specialMessage) {
    specialMessage.classList.remove('show');
  }
});document.getElementById('closeDialog').addEventListener('click',()=>dialog.close());
document.getElementById('dialogDone').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target === dialog) dialog.close();});
const languageToggle = document.getElementById('languageToggle');
languageToggle.addEventListener('click',()=>{
  const showEnglish = document.getElementById('letterEnglish').hidden;
  document.getElementById('letterEnglish').hidden = !showEnglish;
  document.getElementById('letterHindi').hidden = showEnglish;
  languageToggle.textContent = showEnglish ? 'Read in Hindi–Haryanvi' : 'Read in English';
});
document.getElementById('wishButton').addEventListener('click',event=>{
  document.getElementById('wishResult').textContent = 'Tera wish sitaaron tak pahunch gaya ✨';
  event.currentTarget.innerHTML = '<span class="wish-button-icon">✦</span> Wish sent';
  burstConfetti();
});

function burstConfetti(){
  const colors=['#f7a9c1','#f8d49f','#fff0d7','#b69ad6','#e98fab'];
  for(let i=0;i<75;i++){
    const bit=document.createElement('i'); bit.className='confetti'; bit.style.left=`${Math.random()*100}vw`;
    bit.style.background=colors[i%colors.length]; bit.style.setProperty('--drift',`${(Math.random()-.5)*220}px`);
    bit.style.animationDelay=`${Math.random()*.35}s`; document.body.appendChild(bit); setTimeout(()=>bit.remove(),3000);
  }
}
const soundButton=document.getElementById('soundButton'); let audioContext=null, soundOn=false;
soundButton.addEventListener('click',()=>{
  soundOn=!soundOn; soundButton.querySelector('.sound-label').textContent=soundOn?'Sound on':'Sound off';
  if(soundOn){
    audioContext ||= new (window.AudioContext||window.webkitAudioContext)();
    [523.25,659.25,783.99].forEach((frequency,index)=>{
      const osc=audioContext.createOscillator(), gain=audioContext.createGain();
      osc.type='sine'; osc.frequency.value=frequency; gain.gain.setValueAtTime(.0001,audioContext.currentTime+index*.22);
      gain.gain.exponentialRampToValueAtTime(.045,audioContext.currentTime+index*.22+.04); gain.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+index*.22+.6);
      osc.connect(gain); gain.connect(audioContext.destination); osc.start(audioContext.currentTime+index*.22); osc.stop(audioContext.currentTime+index*.22+.65);
    });
  }
});
