/* ===== sound effects (synthesized with Web Audio, no audio files) ===== */
var Sound=(function(){
  var ctx=null;
  function ac(){
    if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){ctx=null;}}
    if(ctx&&ctx.state==='suspended'){try{ctx.resume();}catch(e){}}
    return ctx;
  }
  /* iPhone only allows audio after a touch: unlock on the first tap */
  ['touchstart','touchend','mousedown','click'].forEach(function(ev){document.addEventListener(ev,function(){var c=ac();if(c&&!c._unlocked){try{var b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0);c._unlocked=true;}catch(e){}}},{passive:true});});
  function enabled(){return !(typeof P!=='undefined'&&P&&P.sound===false);}
  /* wooden "clack": short filtered noise burst + low body thump */
  function knock(vol,freq,dur,delay){
    var c=ac();if(!c)return;var t=c.currentTime+(delay||0);
    var len=Math.max(1,Math.floor(c.sampleRate*dur)),buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
    for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,5);
    var src=c.createBufferSource();src.buffer=buf;
    var bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=freq;bp.Q.value=2.5;
    var g=c.createGain();g.gain.value=vol;src.connect(bp);bp.connect(g);g.connect(c.destination);src.start(t);
    var o=c.createOscillator(),og=c.createGain();o.type='sine';
    o.frequency.setValueAtTime(freq/7,t);o.frequency.exponentialRampToValueAtTime(freq/12,t+dur*1.5);
    og.gain.setValueAtTime(vol*0.9,t);og.gain.exponentialRampToValueAtTime(0.001,t+dur*1.5);
    o.connect(og);og.connect(c.destination);o.start(t);o.stop(t+dur*1.6);
  }
  function tone(f,delay,dur,vol,type){
    var c=ac();if(!c)return;var t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();
    o.type=type||'triangle';o.frequency.value=f;
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.25,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+0.05);
  }
  return {
    move:function(){if(enabled())knock(1.0,1900,0.08);},
    capture:function(){if(enabled()){knock(1.0,1500,0.11);knock(0.8,2300,0.07,0.07);}},
    check:function(){if(enabled()){knock(1.0,1900,0.08);tone(880,0.08,0.18,0.28);tone(1175,0.22,0.3,0.28);}},
    select:function(){if(enabled())knock(0.35,2600,0.04);},
    win:function(){if(enabled())[523,659,784,1047].forEach(function(f,i){tone(f,i*0.13,0.35,0.25);});},
    lose:function(){if(enabled())[392,330,262].forEach(function(f,i){tone(f,i*0.18,0.4,0.22,'sine');});},
    draw:function(){if(enabled()){tone(523,0,0.3,0.22);tone(523,0.25,0.3,0.22);}},
    /* pick the right sound for a move played from board position b */
    forMove:function(b,m){
      if(!enabled()||!m)return;
      var side=b[m>>7]>>3,q=b[m&127],b2=b.slice();b2[m&127]=b2[m>>7];b2[m>>7]=0;
      if(inCheck(b2,1-side))this.check();else if(q)this.capture();else this.move();
    }
  };
})();
