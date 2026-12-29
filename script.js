(() => {
  const monitor = document.getElementById('monitor');
  const bpmEl = document.getElementById('bpm');
  const trace = document.getElementById('traceLine');
  const status = document.getElementById('statusText');
  const glitch = document.getElementById('glitch');
  const cracks = document.getElementById('cracks');
  const ghost = document.getElementById('ghost');
  const hint = document.getElementById('hint');
  let audio, started = false, triggered = false, beatTimer, beat = 0;

  function audioReady() {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  }
  function tone(freq, duration, type='sine', volume=.12, endFreq=freq) {
    if (!audio) return;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, audio.currentTime);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(1,endFreq), audio.currentTime + duration);
    gain.gain.setValueAtTime(volume, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + duration);
    osc.connect(gain).connect(audio.destination); osc.start(); osc.stop(audio.currentTime + duration);
  }
  function noise(duration=.3, volume=.2, filterFreq=1800) {
    if (!audio) return;
    const length = Math.floor(audio.sampleRate * duration), buffer = audio.createBuffer(1,length,audio.sampleRate), data = buffer.getChannelData(0);
    for (let i=0;i<length;i++) data[i] = Math.random()*2-1;
    const src = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
    src.buffer=buffer; filter.type='bandpass'; filter.frequency.value=filterFreq;
    gain.gain.setValueAtTime(volume,audio.currentTime); gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);
    src.connect(filter).connect(gain).connect(audio.destination); src.start();
  }
  function heartbeat() {
    tone(880,.075,'sine',.11); setTimeout(()=>tone(660,.08,'sine',.09),115);
    beat = (beat + 1) % 4;
    const x = 100 + beat * 20;
    trace.setAttribute('points', `0,110 100,110 ${x},110 ${x+12},103 ${x+24},110 ${x+50},110 ${x+64},25 ${x+78},190 ${x+92},75 ${x+106},110 1000,110`);
  }
  function start() {
    audioReady(); if (started) return; started=true; hint.textContent='S 키를 눌러 심박 정지';
    heartbeat(); beatTimer=setInterval(heartbeat, 830);
  }
  function scream() {
    // A short synthetic horror shriek; no external audio file required.
    tone(620,1.35,'sawtooth',.16,1150);
    tone(910,1.15,'triangle',.08,430);
    setTimeout(()=>noise(.7,.055,2600),180);
  }
  function trigger() {
    if (triggered) return; triggered=true; audioReady(); clearInterval(beatTimer);
    bpmEl.textContent='0'; status.textContent='ASYSTOLE'; monitor.classList.add('flatline');
    trace.setAttribute('points','0,110 1000,110');
    tone(740,1.7,'sine',.18,740); // sustained flatline tone
    setTimeout(()=>{ glitch.classList.add('active'); noise(1.7,.22,1900); },1800);
    setTimeout(()=>{ tone(58,.75,'sawtooth',.4,28); noise(.45,.45,420); cracks.classList.add('active'); monitor.classList.add('horror'); },3650);
    setTimeout(()=>{ ghost.classList.add('active'); scream(); },4350);
    setTimeout(()=>{ ghost.classList.remove('active'); },5550);
    setTimeout(()=>{ glitch.classList.add('active'); cracks.classList.add('active'); },5600);
  }
  document.addEventListener('keydown', e => { if (e.key.toLowerCase()==='s' && !e.repeat) { if(!started) start(); trigger(); } });
  monitor.addEventListener('click', start, {once:true});
})();
