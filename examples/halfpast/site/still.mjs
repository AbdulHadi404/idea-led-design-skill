// Writes the pictures at rest into index.html, for visitors without scripts.
// Run it (node still.mjs) after a change to team.js, strip.js or the day in app.js. The page itself doesn't need it.
import {readFileSync,writeFileSync} from 'node:fs';
import {row,freeHalves,placeOf} from './strip.js';import {team} from './team.js';
import {start,next,clock} from './rules.js';import {day,key} from './app.js';
const f=new URL('./index.html',import.meta.url);let h=readFileSync(f,'utf8');
const put=(n,s)=>{h=h.replace(new RegExp(`<!--${n}-->[\\s\\S]*<!--/${n}-->`),()=>`<!--${n}-->${s}<!--/${n}-->`)};
const x=placeOf(freeHalves(team)[0]);
put('row',row(team,2).replace(/(<path |<g )/g,`$1transform="translate(${-x})" `));
let s=next(next(start(team),{type:'find'}),{type:'yes'});
put('app',`<div class="seen"><div class="grid" aria-hidden="true">${day(s,s.pick.day,{lit:s.pick})}</div>${key}<div class="panel"><div class="result"><p><strong>${clock(s.pick.at)} to ${clock(s.pick.at+2)}</strong> <span>Everybody is free</span></p></div></div></div>`);
// the sheets
const U=40,H=72,W=16*U,mine=[[[0,2],[4,3],[11,3]],[[1,2],[6,2],[13,3]],[[2,4],[9,2],[14,2]],[[0,3],[8,4]],[[3,2],[7,3],[12,4]]],
 theirs=[[[2,2],[8,2],[11,2]],[[3,3],[9,4]],[[2,4],[7,2],[12,2]],[[4,3],[13,3]],[[0,2],[7,3],[11,1]]];
const slot=(d,a,n)=>{const x=a*U+5,y=d*H+7,w=n*U-10,h=H-14,r=7;return `M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1-${r} ${r}h-${w-2*r}a${r} ${r} 0 0 1-${r}-${r}v-${h-2*r}a${r} ${r} 0 0 1 ${r}-${r}z`};
const sheet=(c,l)=>`<div class="${c}"><svg viewBox="0 0 ${W} ${5*H}" aria-hidden="true"><path fill-rule="evenodd" d="M10 0H${W-10}a10 10 0 0 1 10 10V${5*H-10}a10 10 0 0 1-10 10H10a10 10 0 0 1-10-10V10a10 10 0 0 1 10-10z${l.map((r,d)=>r.map(([a,n])=>slot(d,a,n)).join('')).join('')}"/></svg></div>`;
put('sheets',`<div class="sheets">${sheet('mine',mine)}${sheet('theirs',theirs)}</div>`);
writeFileSync(f,h);
