const onboardingForm = document.getElementById('onboardingForm');
const matchResult = document.getElementById('matchResult');
const matchCards = document.getElementById('matchCards');
const compatScore = document.getElementById('compatScore');
const staticMatches = document.getElementById('staticMatches');
const exploreCards = document.getElementById('exploreCards');
const dashMatches = document.getElementById('dashMatches');
const chatHistory = document.getElementById('chatHistory');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');

const onboardingPanel = document.getElementById('onboardingPanel');
const matchesPanel = document.getElementById('matchesPanel');
const explorePanel = document.getElementById('explorePanel');
const dashboardPanel = document.getElementById('dashboardPanel');
const steps = document.querySelectorAll('button[data-step]');

const exploreData = [
  {name:'Nina Kapoor',role:'YouTube Creator',focus:'Startup growth content',skills:'Editing, SEO, Strategy',commit:'4 hrs/day',looking:'Tech thinker',category:'YouTube',vision:'Build 100k audience demo day',score:92},
  {name:'Ravi Sen',role:'Startup Founder',focus:'AI product MVP',skills:'Product, Python, GTM',commit:'5+ hrs/day',looking:'Designer + Marketer',category:'Startup',vision:'Scale to $5k MRR',score:89},
  {name:'Lina Rose',role:'Freelancer',focus:'UX design + launch',skills:'Figma, Research',commit:'3 hrs/day',looking:'Full-stack dev',category:'Freelancer',vision:'Build SaaS landing in 4 weeks',score:87},
  {name:'Jared Wu',role:'Student',focus:'Biz idea studio',skills:'Pitching, Data',commit:'2-3 hrs/day',looking:'Developer',category:'Student',vision:'Enter campus startup fair',score:84},
  {name:'Sara',role:'Online Business',focus:'E-commerce launch',skills:'Facebook Ads, Copy',commit:'4 hrs/day',looking:'Ops partner',category:'Online Business',vision:'Launch in 30 days',score:91}
];

const matchesData = [
  {name:'Maya Chen',desc:'Product-focused partner with growth mindset',compat:'95%',score:'High',commit:'5 hrs/day',personality:'Planner'},
  {name:'Aarav Patel',desc:'Creator and execution-oriented collaborator',compat:'92%',score:'High',commit:'4 hrs/day',personality:'Creative thinker'},
  {name:'Olivia Park',desc:'Startup founder with strong discipline',compat:'90%',score:'High',commit:'6 hrs/day',personality:'Leader'}
];

function renderCards(target, list) {
  target.innerHTML = list.map(item => `<article class="card"><h4>${item.name}</h4><p><strong>${item.role || item.desc}</strong></p><p>${item.vision || item.focus || item.desc}</p><p><strong>Skills:</strong> ${item.skills || '-'} · <strong>Commitment:</strong> ${item.commit || '-'} · <strong>Personality:</strong> ${item.personality || '-'}</p><p><span class="pill">Score ${item.score || item.compat}</span></p></article>`).join('');
}

renderCards(staticMatches, matchesData);
renderCards(exploreCards, exploreData);

onboardingForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const project = document.getElementById('goalProject').value;
  const mainGoal = document.getElementById('mainGoal').value;
  const seriousness = document.getElementById('seriousness').value;
  const hours = document.getElementById('hoursPerDay').value;
  const personality = document.getElementById('personality').value;

  let score = 70;
  if (seriousness === 'Highly committed') score += 12;
  if (hours === '5+') score += 8;
  if (project === 'Startup' || project === 'YouTube') score += 4;
  if (personality === 'Leader' || personality === 'Creative') score += 3;
  if (mainGoal === 'Start company' || mainGoal === 'Earn money') score += 3;
  score = Math.min(99, score);
  compatScore.textContent = `${score}%`;

  const calculated = [
    {name:'Aarav Patel',role:'Startup Founder',focus:`${project} + ${mainGoal}`,skills:'Product, Strategy',commit:'5 hrs/day',personality:'Planner',vision:'Build launch-ready product',score:score - 2},
    {name:'Mina Lopez',role:'Creator',focus:'Audience growth + income',skills:'Video, Growth',commit:'4 hrs/day',personality:'Creative thinker',vision:'Reach 50k in 90 days',score:score - 5},
    {name:'Dinesh Raj',role:'Freelancer',focus:'Tech execution',skills:'Node.js, API',commit:'3 hrs/day',personality:'Executor',vision:'Ship MVP in 3 weeks',score:score - 9},
  ];
  renderCards(matchCards, calculated);
  matchResult.classList.remove('hidden');
  onboardingPanel.scrollIntoView({behavior:'smooth'});
  dashMatches.textContent = `${Math.max(3, Math.round(score / 30))} live matches`;
});

steps.forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('section.panel').forEach(s => s.classList.add('hidden'));
    const step = btn.dataset.step;
    if(step==='onboarding') onboardingPanel.classList.remove('hidden');
    if(step==='matches') matchesPanel.classList.remove('hidden');
    if(step==='explore') explorePanel.classList.remove('hidden');
    if(step==='dashboard') dashboardPanel.classList.remove('hidden');
  });
});

document.getElementById('startOnboarding').addEventListener('click', () => {
  onboardingPanel.classList.remove('hidden');
  onboardingPanel.scrollIntoView({behavior:'smooth'});
});
document.getElementById('viewExplore').addEventListener('click', () => {
  explorePanel.classList.remove('hidden');
  explorePanel.scrollIntoView({behavior:'smooth'});
});

const chips = document.querySelectorAll('.chip');
chips.forEach(chip => {
  chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const category = chip.dataset.category;
    const filtered = category === 'All' ? exploreData : exploreData.filter(i => i.category === category);
    renderCards(exploreCards, filtered);
  });
});

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  const node = document.createElement('div'); node.className='msg right'; node.innerHTML = '<span>You</span><p>'+text+'</p>';
  chatHistory.appendChild(node);
  chatInput.value='';
  chatHistory.scrollTop = chatHistory.scrollHeight;
});

// initial state
matchesPanel.classList.add('hidden');
explorePanel.classList.add('hidden');
dashboardPanel.classList.add('hidden');
matchResult.classList.add('hidden');
