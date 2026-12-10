__mods["data/perks.js"]=(()=>{
// Each character has a foundation and two specialist branches.
const perks={
 kirill:[{id:'analysis',name:'Холодный расчёт',desc:'+4 п.п. к самостоятельным ответам на вопросы логики и науки.'},{id:'diplomat',requires:'analysis',name:'Дипломат',desc:'При поддержке Кирилл восстанавливает на 4 единицы больше.'},{id:'reserve',requires:'analysis',name:'Запас сил',desc:'На викторине накапливает на 2 единицы меньше усталости.'}],
 anton:[{id:'steel',name:'Железные нервы',desc:'+6 к эффективному самоконтролю.'},{id:'wit',requires:'steel',name:'Острый язык',desc:'+2 к базовой силе подкола и провокации (до сопротивления).'}, {id:'comeback',requires:'steel',name:'Держать удар',desc:'При неудаче получает на 2 единицы меньше стресса.'}],
 leonid:[{id:'logic',name:'Логическая школа',desc:'+5 п.п. к самостоятельным ответам по математике, логике и технике.'},{id:'efficient',requires:'logic',name:'Оптимизация',desc:'На викторине накапливает на 2 единицы меньше усталости.'},{id:'discipline',requires:'logic',name:'Дисциплина мысли',desc:'Действие «Сосредоточиться» снимает ещё 3 единицы стресса.'}]
};
const hasPerk=(c,id)=>Array.isArray(c?.perks)&&c.perks.includes(id);

return {perks,hasPerk};
})();
