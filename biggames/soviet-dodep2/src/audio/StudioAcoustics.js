__mods["src/audio/StudioAcoustics.js"]=(()=>{
// Inspired by the submitted HTML: stereo room impulse and compressor. Music stays dry.
function studioAcoustics(ctx,fx){const compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-16;compressor.knee.value=16;compressor.ratio.value=5;compressor.attack.value=.008;compressor.release.value=.18;fx.connect(compressor);const room=ctx.createConvolver(),send=ctx.createGain(),len=Math.floor(ctx.sampleRate*1.25),impulse=ctx.createBuffer(2,len,ctx.sampleRate);for(let c=0;c<2;c++){const d=impulse.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.7)*.5;}room.buffer=impulse;send.gain.value=.16;fx.connect(room);room.connect(send);send.connect(compressor);compressor.connect(ctx.destination);return {room,send,compressor};}

return {studioAcoustics};
})();
