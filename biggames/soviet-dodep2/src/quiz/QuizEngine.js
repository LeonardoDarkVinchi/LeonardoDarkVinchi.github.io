__mods["src/quiz/QuizEngine.js"]=(()=>{
const {questions}=__mods["data/questions.js"];const {pick,shuffle,random}=__mods["src/core/RandomEngine.js"];
function question(s,level){let pool=questions.filter(q=>q.level===level&&!s.usedQuestions.includes(q.id));if(!pool.length){s.usedQuestions=s.usedQuestions.filter(id=>!questions.some(q=>q.id===id&&q.level===level));pool=questions.filter(q=>q.level===level);}const last=questions.find(q=>q.id===s.usedQuestions.at(-1));const different=pool.filter(q=>q.category!==last?.category);if(different.length)pool=different;const varied=pool.filter(q=>!q.id.startsWith('calc-'));const q=pick(s,varied.length&&random(s)<.72?varied:pool);s.usedQuestions.push(q.id);return {...q,options:shuffle(s,q.options)};}

return {question};
})();
