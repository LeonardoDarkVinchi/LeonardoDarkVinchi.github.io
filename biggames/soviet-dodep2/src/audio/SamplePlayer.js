__mods["src/audio/SamplePlayer.js"]=(()=>{
// Recorded ability cues are independent of optional system speech synthesis.
class SamplePlayer {
 constructor(settings,onActive=()=>{}){this.settings=settings;this.onActive=onActive;this.active=null;}
 volume(){return Math.max(0,Math.min(1,(this.settings.master??1)*(this.settings.sfx??1)));}
 update(){if(this.active){this.active.el.volume=this.volume();if(!this.active.el.volume)this.stop();}}
 stop(){this.active?.finish();}
 play(id){this.stop();if(id!=='aniki'||!this.volume())return Promise.resolve(false);
  return new Promise(resolve=>{let el;try{el=new Audio();}catch{return resolve(false);}
   let timer=null,done=false;
   const finish=(played=false)=>{if(done)return;done=true;clearTimeout(timer);el.removeEventListener('ended',end);el.removeEventListener('error',error);try{el.pause();el.removeAttribute('src');el.load();}catch{}if(this.active?.el===el){this.active=null;this.onActive(false);}resolve(played);};
   const end=()=>finish(true),error=()=>finish(false);this.active={el,finish};
   el.addEventListener('ended',end);el.addEventListener('error',error);el.volume=this.volume();el.preload='auto';const rate=Math.min(2,this.settings.reduced?2:Math.max(1,this.settings.speed||1));el.defaultPlaybackRate=rate;
   // Fail open if media loading/decoding stalls. Never leave the game locked.
   timer=setTimeout(error,35000/rate+3000);this.onActive(true);
   try{el.src=globalThis.DODEP_SFX?.aniki||'assets/sfx/aniki.mp3';el.playbackRate=rate;Promise.resolve(el.play()).catch(error);}catch{error();}
  });
 }
}

return {SamplePlayer};
})();
