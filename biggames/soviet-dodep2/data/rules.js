__mods["data/rules.js"]=(()=>{
const TARGET=1998;
const symbols=[{id:'lemon',name:'Лимон',weight:25,points:90},{id:'cherry',name:'Вишня',weight:23,points:120},{id:'bell',name:'Колокол',weight:18,points:160},{id:'ruble',name:'Рубль',weight:13,points:200},{id:'star',name:'Звезда',weight:9,points:250},{id:'hammer',name:'Серп и молот',weight:6,points:300},{id:'seven',name:'Семёрка',weight:4,points:400},{id:'quality',name:'Знак качества',weight:2,points:500}];
const quizPoints=[40,80,120,180];
const roles=['slot','quiz','support'];const roleNames={slot:'Автомат',quiz:'Викторина',support:'Поддержка'};
const settingsDefault={master:0.85,musicAuto:true,music:0.25,sfx:0.55,speech:0.7,voice:false,censor:true,speed:1,reduced:false};

return {TARGET,symbols,quizPoints,roles,roleNames,settingsDefault};
})();
