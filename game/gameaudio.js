function makeGameAudio() {
  let ctx, output, buffer, score, effects, timer, sleep;
  let enabled = false, paused = false, active = false;
  let level = 0, eighth = 0, next = 0, last = {};
  const rand = Math.random, pitch = n => 293.665 * 2 ** (n/12);
  const gain = (n, target) => {
    const g = ctx.createGain();
    g.gain.value = n;
    g.connect(target);
    return g;
  };
  function init() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    try { ctx = new Context({latencyHint:'interactive'}); }
    catch { return; }
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -14;
    limit.knee.value = 9;
    limit.ratio.value = 8;
    limit.attack.value = .003;
    limit.release.value = .17;
    limit.connect(gain(.76, ctx.destination));
    output = gain(0, limit);
    score = gain(.78, output);
    const delay = ctx.createDelay();
    delay.delayTime.value = .32;
    score.connect(delay);
    const tail = gain(.19, output);
    delay.connect(tail);
    tail.connect(delay);
    buffer = ctx.createBuffer(2, Math.ceil(ctx.sampleRate*4.7), ctx.sampleRate);
    for (let ch=0; ch<2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i=0; i<data.length; i++) data[i] = 2*rand()-1;
    }
    const wind = ctx.createBufferSource(), band = ctx.createBiquadFilter();
    wind.buffer = buffer;
    wind.loop = true;
    band.type = 'bandpass';
    band.frequency.value = 315;
    band.Q.value = .66;
    const swell = ctx.createOscillator();
    swell.frequency.value = .113;
    swell.connect(gain(85, band.frequency));
    wind.connect(band).connect(gain(.055, output));
    swell.start();
    wind.start();
  }

  // Every voice has a short attack and a smooth release, including percussion.
  function voice(t, hz, end, duration, volume, kind='sine', attack=.007, bus=effects) {
    const env = gain(0, bus), a = env.gain;
    a.setValueAtTime(0,t);
    a.linearRampToValueAtTime(volume,t+attack);
    a.exponentialRampToValueAtTime(.00002,t+duration);
    a.linearRampToValueAtTime(0,t+duration+.006);
    let src, freq;
    if (kind === 'air') {
      src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = .79;
      freq = filter.frequency;
      src.connect(filter).connect(env);
      src.start(t, rand()*2.4);
    } else {
      src = ctx.createOscillator();
      src.type = kind;
      freq = src.frequency;
      src.connect(env);
      src.start(t);
    }
    freq.setValueAtTime(hz,t);
    if (hz !== end) freq.exponentialRampToValueAtTime(end,t+duration*.6);
    src.stop(t+duration+.012);
  }
  function bell(t,n,loud=.055,len=.78,bus=effects) {
    const h = pitch(n);
    voice(t,h,h,len,loud,'sine',.014,bus);
    voice(t,2.002*h,2.002*h,len*.55,loud*.21,'sine',.006,bus);
  }

  // Relative to D4. The same rising motif returns over a minor bass in the storm.
  const major = [[-12,4,7],[-7,9,12],[-15,4,9],[-5,2,9],
                 [-7,9,12],[-12,4,7],[-5,2,7],[-12,4,7]];
  const minor = [[-15,4,9],[-7,9,12],[-12,4,7],[-5,2,9],
                 [-15,4,9],[-7,9,12],[-5,2,7],[-8,1,9]];
  const tune = [
    [7,,12,14,,16,,7], [9,,,12,,9,5], [4,,7,9,,12,,16], [14,,,9,,7,2],
    [5,,9,12,,14,,9], [7,,4,,,2,4], [7,,9,14,,9,7], [12,,,,,,4]
  ];
  const storm = [
    [9,,4,7,9,,12], [5,9,,12,9,,5], [7,,4,7,12,,16], [14,,,9,,7,2],
    [4,,9,12,16,,12], [9,12,,14,17,,14], [14,,7,9,,14,9], [4,,,1,,4,9]
  ];
  function beat(t) {
    const bar = (eighth >> 3) % 8, k = eighth % 8;
    const [root,third,fifth] = (level===2 ? minor : major)[bar];
    const h = pitch(root-12);
    if (k===0 || (level && k===4)) {
      voice(t,h,h,level ? .95 : 2.1,.044,'triangle',.025,score);
      if (!k) voice(t,h*2,h*2,1.65,.021,'sine',.02,score);
    }
    if ((level && k%2===1) || k===2 || k===6) {
      const p = pitch([third,fifth,root+12,fifth][k>>1]-12);
      voice(t,p,p,.73,.022,'triangle',.016,score);
    }
    const n = (level===2 ? storm : tune)[bar][k];
    if (n != null && (level || (!k || k===3 || k===5))) {
      bell(t,n,level ? .026 : .022,level ? .94 : 1.7,score);
    }
    if (level) {
      if (k===0 || k===4 || (level===2 && k===7))
        voice(t,141,51,.28,.069,'sine',.005,score);
      if (k%4===2) voice(t,850,420,.19,.093,'air',.009,score);
      else if (k%2===1) voice(t,4400,2700,.092,.027,'air',.007,score);
    }
    eighth = (eighth+1)%64;
  }
  function schedule() {
    if (!active) return;
    const now = ctx.currentTime;
    if (next < now) next = now+.015;
    while (next < now+.125) {
      beat(next);
      next += 30/[81,109,129][level];
    }
    timer = setTimeout(schedule,51);
  }
  function sync() {
    const on = enabled && !paused && !document.hidden;
    if (!ctx || on===active) return;
    active = on;
    clearTimeout(timer);
    clearTimeout(sleep);
    const now = ctx.currentTime;
    if (on) {
      ctx.resume().catch(()=>{});
      effects = gain(1,output);
      last = {};
      output.gain.setTargetAtTime(1,now,.026);
      schedule();
    } else {
      // Retire this effects bus so a half-played flourish cannot return after a pause.
      effects.gain.setTargetAtTime(0,now,.011);
      effects.gain.setValueAtTime(0,now+.1);
      output.gain.setTargetAtTime(0,now,.018);
      sleep = setTimeout(()=>{ if (!active) ctx.suspend().catch(()=>{}); },155);
    }
  }
  document.addEventListener('visibilitychange',sync);
  function enable(on) {
    enabled = !!on;
    if (enabled && !ctx) init();
    if (ctx && active && enabled && ctx.state!=='running') ctx.resume().catch(()=>{});
    sync();
  }
  function pause(on) { paused = !!on; sync(); }
  function music(n) { level = n===2 ? 2 : n===1 ? 1 : 0; }
  function play(name,value=0) {
    if (!active) return;
    const t = ctx.currentTime+.005;
    if (t-last[name] < (name==='step' ? .095 : .034)) return;
    last[name] = t;
    const i = value===2 ? 2 : value===1 ? 1 : 0;
    const air = (f,g,d,v,a=.009,dt=0) => voice(t+dt,f,g,d,v,'air',a);
    const tone = (f,g,d,v,dt=0,type='sine') => voice(t+dt,f,g,d,v,type);
    const notes = (line,spacing,v=.056,len=.81) =>
      line.forEach((n,k)=>bell(t+k*spacing,n,v,len));
    switch(name) {
      case 'step':
        air(570+rand()*340,200,.108,i ? .16 : .11);
        tone(137+rand()*32,80,.083,i ? .048 : .031);
        break;
      case 'jump':
        air(390,1900,.31,.19,.043);
        tone(254,610,.245,.065,0,'triangle');
        bell(t+.095,14,.033,.5);
        break;
      case 'land':
        tone(168,54,.18,.111);
        air(970,220,.185,.245);
        break;
      case 'roll':
        air(1200,240,.33,.235,.064);
        air(450,1600,.23,.16,.048,.11);
        tone(160,74,.27,.058);
        break;
      case 'swing':
        air(310,2120+i*370,.226+.044*i,.265,.05);
        air(1950,460,.19,.141,.015,.055);
        tone([315,395,464][i],[588,739,880][i],.189,.063,.01,'triangle');
        bell(t+.077,[12,16,19][i],.035,.51);
        break;
      case 'hit':
        tone(243-i*19,66-i*9,.214+.04*i,.21+.017*i);
        tone(596,137,.098,.095,.006,'triangle');
        air(1950,430,.171,.37,.004);
        bell(t+.031,[7,12,16][i],.073);
        if (i===2) { air(670,160,.44,.23,.016,.07); bell(t+.1,19,.067); }
        break;
      case 'hurt':
        tone(356,108,.356,.141,0,'triangle');
        tone(149,61,.285,.173);
        air(955,150,.338,.27);
        break;
      case 'cue':
        air(180,1190,.58,.113,.27);
        tone(196,277,.33,.076,0,'triangle');
        tone(277,392,.31,.084,.177,'triangle');
        break;
      case 'slam':
        tone(193,43,.82,.251);
        air(1650,160,.59,.44,.006);
        air(415,110,1.31,.53,.079,.041);
        tone(90,39,.61,.138,.16,'triangle');
        break;
      case 'feather':
        air(590,3400,.34,.13,.032);
        notes([14,19,23],.096,.048,.56);
        break;
      case 'chime':
        tone(1150,570,.105,.052);
        bell(t,19,.044,.29);
        break;
      case 'burst':
        air(300,2600,.46,.26,.141);
        air(1940,145,.91,.32,.018,.163);
        tone(223,47,.87,.217,.15);
        notes([0,7,12,16,19,24],.059,.078,1.23);
        break;
      case 'collect': notes([12,19],.073,.062,.49); break;
      case 'spawn': air(265,1140,.43,.22,.091); tone(110,246,.34,.057); break;
      case 'clear': notes([4,7,12,16],.115,.074,.96); break;
      case 'win':
        notes([0,4,7,12,9,14,16,19],.135,.082,1.35);
        for (const n of [0,7,12]) bell(t+1.09,n,.068,1.83);
        break;
      case 'lose': notes([9,4,2,-3],.268,.074,1.52); break;
      case 'ui': bell(t,7,.051,.28); break;
    }
  }
  return {enable,pause,play,music};
}
