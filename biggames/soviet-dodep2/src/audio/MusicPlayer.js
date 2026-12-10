__mods["src/audio/MusicPlayer.js"]=(()=>{
const {tracks,sceneTracks}=__mods["data/music.js"];
/** Each track uses an independent media element. Events from retired tracks cannot corrupt current playback. */
class MusicPlayer {
 constructor(settings){this.settings=settings;this.scene='menu';this.index=-1;this.started=false;this.paused=false;this.failed=false;this.automatic=settings.musicAuto!==false;this.generation=0;this.duck=1;this.el=this.makeAudio();this.update();}
 makeAudio(){const el=new Audio();el.preload='metadata';const live=fn=>()=>{if(this.el===el)fn();};el.addEventListener('playing',live(()=>{this.failed=false;this.notify();}));el.addEventListener('ended',live(()=>this.next(1,true)));el.addEventListener('error',live(()=>{this.failed=true;this.notify();}));for(const event of ['play','pause','loadedmetadata','timeupdate','volumechange'])el.addEventListener(event,live(()=>this.notify()));return el;}
 notify(){document.dispatchEvent(new Event('dodep-music'));}
 update(){this.el.volume=Math.max(0,Math.min(1,this.settings.music*(this.settings.master??1)*this.duck));this.notify();}
 setDuck(value){this.duck=value;this.update();}
 unlock(){if(this.started)return;this.started=true;if(this.index<0)this.select((sceneTracks[this.scene]||sceneTracks.menu)[0]);else if(!this.paused)this.play();}
 play(){if(!this.started||this.paused)return;const el=this.el,generation=++this.generation;const failed=err=>{if(el===this.el&&generation===this.generation&&!this.paused&&err?.name!=='AbortError'){this.failed=true;this.notify();}};try{Promise.resolve(el.play()).catch(failed);}catch(err){failed(err);}}
 select(i){if(!Number.isInteger(i)||i<0||i>=tracks.length)return;const old=this.el;this.el=this.makeAudio();this.generation++;old.pause();old.removeAttribute?.('src');old.load();this.failed=false;this.index=i;this.el.volume=Math.max(0,Math.min(1,this.settings.music*(this.settings.master??1)*this.duck));this.el.src=globalThis.DODEP_MUSIC?.[tracks[i].id]||tracks[i].path;this.el.load();if(!this.paused)this.play();this.notify();}
 setScene(scene){if(this.scene===scene)return;this.scene=scene;const list=sceneTracks[scene]||sceneTracks.menu;if(this.automatic&&!list.includes(this.index))this.select(list[0]);}
 next(dir=1,ended=false){const list=ended&&this.automatic?(sceneTracks[this.scene]||sceneTracks.menu):tracks.map((_,i)=>i);const pos=list.indexOf(this.index);this.select(list[pos<0?(dir<0?list.length-1:0):(pos+dir+list.length)%list.length]);}
 toggle(){this.started=true;if(this.index<0){this.paused=false;this.select((sceneTracks[this.scene]||sceneTracks.menu)[0]);return;}this.paused=!this.el.paused;if(this.paused){this.generation++;this.el.pause();}else{this.failed=false;this.play();}this.notify();}
 setAutomatic(on){this.automatic=on;this.settings.musicAuto=on;if(on){const list=sceneTracks[this.scene]||sceneTracks.menu;if(!list.includes(this.index))this.select(list[0]);}this.notify();}
}

return {MusicPlayer};
})();
