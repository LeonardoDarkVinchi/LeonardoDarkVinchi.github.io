__mods["src/ui/Dialogue.js"]=(()=>{
class Dialogue {constructor(audio,settings){this.audio=audio;this.settings=settings;this.timer=null;this.active=null;}stop(){clearInterval(this.timer);this.timer=null;this.active=null;this.audio.stopSpeech();}show(element,name,text){clearInterval(this.timer);const out=element.querySelector('.dialogue-text');if(!out)return;const textClean=this.settings.censor?text.replace(/хуесос/gi,'везунчик').replace(/говна/gi,'бракованного металла'):text;out.textContent='';this.active={out,text:textClean};this.audio.speak(name,textClean);if(this.settings.reduced||this.settings.speed>=5){this.reveal();return;}let i=0;this.timer=setInterval(()=>{i+=Math.max(1,this.settings.speed);out.textContent=textClean.slice(0,i);if(i>=textClean.length)this.reveal();},22);}reveal(){if(!this.active)return false;this.active.out.textContent=this.active.text;clearInterval(this.timer);this.timer=null;this.active=null;return true;}}

return {Dialogue};
})();
