__mods["src/story/HeroStories.js"]=(()=>{
const {heroStories}=__mods["data/heroStories.js"];
const {cast}=__mods["data/characters.js"];
const {change,teamTrust}=__mods["src/characters/CharacterSystem.js"];
const {log}=__mods["src/core/GameState.js"];
function chapterStory(s){const row=heroStories[s.hero]?.[s.league];if(!row)return null;const [title,text,a,b,replyA,replyB]=row;return {key:`story_${s.hero}_${s.league}`,title,text,choices:[a,b],replies:[replyA,replyB]};}
function chooseChapterStory(s,choice){if(s.scene!=='hub'||!['0','1'].includes(String(choice)))return false;const story=chapterStory(s);if(!story||s.flags[story.key]!==undefined)return false;const good=String(choice)==='0';s.flags[story.key]=good?0:1;change(s.people[s.hero],good?{stress:-12,morale:7}:{stress:8,fatigue:5});teamTrust(s,s.hero,good?5:-5);s.hubEvent=story.replies[good?0:1];log(s,cast[s.hero].name,s.hubEvent);return true;}

return {chapterStory,chooseChapterStory};
})();
