import {helpText} from './passport-help-copy.js?v=rules-1';
const el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text??''});
export function renderRuleText(root,markdown){
 root.replaceChildren();let list;
 for(const line of markdown.split(/\r?\n/)){if(!line.trim()||line==='---'){list=null;continue;}const heading=line.match(/^(#{1,3})\s+(.+)/);let node;
 if(heading){list=null;node=el(heading[1].length<3?'h3':'h4');}
 else if(line.startsWith('- ')){if(!list){list=el('ul');root.append(list);}node=el('li');}
 else{list=null;node=el('p');}
 const text=heading?heading[2]:line.replace(/^- /,'');text.split('**').forEach((part,i)=>node.append(el(i%2?'strong':'span',part)));
 (list||root).append(node);
 }
}
export function mountAllianceRules(root,locale){let general=null,active='general';
 const title=el('h2'),nav=el('nav'),body=el('article'),source=el('a'),note=el('p');nav.className='rule-tabs';body.className='rules-body';root.append(title,nav,note,body,source);
 function paint(){const lang=locale(),t=(i)=>helpText(lang,i);title.textContent=t(0);nav.replaceChildren();for(const [key,label] of [['general',1],['train',2],['pvp',3]]){const b=el('button',t(label));b.type='button';b.setAttribute('aria-pressed',String(active===key));b.onclick=()=>{active=key;paint();};nav.append(b);}note.hidden=active==='general'||lang==='en';note.textContent=t(24);body.lang=active==='general'?lang:'en';body.dir=active==='general'&&lang==='ar'?'rtl':'ltr';
 if(active==='general'){const data=general?.translations?.[lang]||general;renderRuleText(body,data?data.introduction+'\n\n'+data.guidelines:t(21));source.href='https://join1616.com/alliances/nvsp/?lang='+lang;source.textContent=t(23)+' · join1616.com';}
 else{renderRuleText(body,active==='train'?trainRules:pvpRules);source.href=active==='train'?'https://portal.join1616.com/alliance-hub.html':'./PvP-Rules_EN.pdf';source.textContent=t(23)+' · '+(active==='train'?'Alliance Hub':'PvP Rules · December 2026');}source.target='_blank';source.rel='noopener';}
 fetch('./alliance-general.json?v=rules-1').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{general=data;paint();}).catch(()=>{body.textContent='The rules could not load. Please open the source link below.';});paint();return {paint};
}
const trainRules=`## Alliance Train — Awards
- **14 days between Awards trains.** One Awards assignment per player per week. Leadership can update the cooldown in the Alliance Hub.
- Only Awards rides count toward this cooldown. Rotation and Purchased rides do not change Awards eligibility.
### Weekly Awards plan
- **Monday — Top VS Score:** Win Week: highest eligible previous-week VS score. Save Week: least overspending after reaching 7.2M on all six days.
- **Tuesday — Top Donations:** highest donation total from the previous week.
- **Wednesday — Alliance Standout:** chosen by leadership.
- **Thursday — Dice Roll:** leadership records the dice-roll winner.
- **Friday — Alliance Standout:** another member chosen by leadership.
- **Saturday and Sunday — R4 Rotation:** R4s rotate, starting with the longest since their last Awards train.
## Alliance Train — Rotation
- No cooldown. A continuous queue gives current non-R4 members their turn. Follow the conductor assignments in the current Alliance Hub schedule.
## Purchased train
- An optional additional train, arranged separately from the alliance assignments. No cooldown.
## Your assignment
- Check the published schedule and leadership announcements for your conductor assignment and departure time.
- The current Alliance Hub schedule and settings are the reference if leadership changes the plan.
Rules copied from the Alliance Hub configuration and Awards plan, checked 10 December 2026.`;
const pvpRules=`## How an event works
Sign up in game with your team preference: A, B or both. Leadership assigns the line-up, starters and substitutes participate, then attendance is reviewed.
- **30 spots per team: 20 starters + 10 substitutes.** If more members sign up, some must sit out.
## Who gets a spot?
- **Seated:** the top 10 by Total Hero Power (THP) and players leadership sets as fixed are always included.
- **Top priority:** anyone left out for lack of space at their last sign-up is first in line.
- **Priority:** everyone else is ordered by highest priority first.
- **Tie-breakers:** more sign-ups over 4 weeks, then more over 6 weeks, then longer since last played, then a draw.
- **Starter or substitute:** in each team, the 20 strongest by first-squad power start; the other 10 are substitutes.
## Your priority
**Priority = times left out for lack of space ÷ times signed up, over the last 4 weeks.**
- Left out at your last sign-up means top priority (100%) next time.
- Example: 4 sign-ups and 2 exclusions = 50%; 8 sign-ups and 3 exclusions ≈ 38%; 8 sign-ups and 1 exclusion ≈ 13%.
- With no sign-ups, priority is 0%. Skipping sign-up deliberately gives no priority.
## What counts?
- Signed up but left out for lack of space: priority increases; if it was your last sign-up, you receive top priority.
- Played as a starter or substitute: priority decreases.
- Did not sign up, withdrew before the line-up, or were banned: does not count.
- Cancelled late, after the line-up: counts as played, plus a yellow card.
- No-show in the line-up without notice: counts as played, plus a ban.
## Two events per week
- Wednesday: Canyon Storm line-up.
- Thursday: Canyon Storm and Desert Storm line-up.
- Friday: Desert Storm.
- Anyone left out on Thursday gets top priority on Friday, even though Canyon Storm has not yet been played when the line-up is made.
- During the season there is only Desert Storm. The same rules apply to the events that take place.
## Cancellations and no-shows
- **Yellow card — late cancellation:** cancelling after the line-up, when the spot can no longer be reassigned, counts as played. The warning lasts 60 days. A second late cancellation during that period becomes a no-show.
- **Red card — no-show:** signed up, in the line-up, and absent without notice. Counts as played and brings a 14-day ban. No spot during the ban; normal eligibility resumes afterward.
- Leadership may adjust warning length (for example 30, 45 or 60 days), or ban length, including a number of events instead (for example the next 2 PvP events).
**Top priority is not a guaranteed spot.** Leadership may decide otherwise in individual cases. Ask leadership to see your priority and the reason for your placement.
PvP Rules · December 2026.`;
