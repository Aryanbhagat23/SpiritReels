// Story ideas that fit together: a rule for the town, a hero, a problem and a twist. {h} is the hero. Everything here is written for this site.
export const HEROES=[['leo','Leo, a normal boy'],['girl','Maya, his clever friend'],['brother','The little brother'],['rex','Rex, the school bully'],['ren','Ren, the new student'],['yumi','Yumi, who trains every day'],['shin','Shin, a young ninja'],['rowan','Rowan, a young knight'],['tobin','Tobin, a poor village boy']]
const w=(title,rule,open,problems,twists)=>({title,rule,open,problems,twists})
export const WORLDS=[
w('The Princess and the Man With No Crown','A princess may only marry a crown',
 `[place=village time=day who={h} do=walk mood=neutral back=many cam=low] In our kingdom, a princess may only marry a crown.
[place=garden time=day who={h},elara do=stand,wave mood=shock,happy item=rose:red@{h} cam=wide] And I had nothing but one red rose.
[place=garden time=day who=elara,{h} do=laugh,shrug mood=happy,happy says=elara tone=happy show=all] "It is the best gift I ever got."`,
 [['The king says no',`[place=castle time=day who=aldric,{h} do=point,kneel mood=angry,sad back=many backdo=shock says=aldric tone=shout show=all] "You are nobody!"
[place=castle time=day who=aldric,{h} do=stand,sad mood=angry,sad back=many cam=wide] The king said she would marry in three days.
[place=balcony time=night who=elara do=cry mood=sad says=elara tone=crying cam=close] "Please do not forget me."`],
  ['Sent to the war',`[place=palace time=dusk who=aldric,{h} do=point,bow mood=angry,sad item=horse cam=wide] The king found out, and he sent me to the war.
[place=camp time=storm who={h} do=run mood=angry fx=rain item=spear@{h} back=many backdo=run cam=side] Nobody ever came home from there.
[place=camp time=night who={h} do=sit mood=sad item=letter@{h} cam=push] Every night, I wrote her a letter.`]],
 [['He lets her go',`[place=chapel time=day who=elara,cedric do=stand,stand mood=sad,happy back=crowd cam=wide] I came back on her wedding day.
[place=chapel time=day who=elara,{h} do=cry,stand mood=sad,sad says={h} tone=whisper show=all] "Be happy. That is all I wanted."
[place=village time=dusk who={h} do=walk mood=sad item=rose:red@{h} fx=petals,calm cam=behind] And I walked home with one red rose.`],
  ['The letters',`[place=balcony time=night who=elara do=stand mood=sad item=letter@elara cam=push] She got every letter. The king never told me.
[place=chapel time=day who=elara do=raise mood=angry fx=drop back=crowd backdo=shock says=elara tone=shout cam=low] "I will not marry a crown!"
[place=village time=dusk who=elara,{h} do=run,shock mood=happy,happy fx=petals cam=push] She came to the village without one.`]]),
w('Every Kiss Costs One Memory','Every kiss takes one memory',
 `[place=village time=dusk who={h} do=stand mood=neutral back=few cam=wide] In this kingdom, every kiss takes one memory.
[place=garden time=night who={h},elara do=stand,wave mood=happy,happy fx=petals cam=push] So I only ever held her hand.`,
 [['Her last wish',`[place=balcony time=night who=elara,{h} do=stand,shock mood=sad,shock says=elara tone=whisper show=all] "Tomorrow I must marry a prince."
[place=balcony time=night who=elara do=stand mood=sad says=elara tone=calm cam=close] "Kiss me once. Then only one of us will hurt."
[place=balcony time=night who={h} do=think mood=sad cam=close] I knew which memory it would take.`],
  ['She forgot me',`[place=palace time=day who={h},elara do=wave,shrug mood=happy,neutral back=few cam=wide] The next morning, she looked at me like a stranger.
[place=palace time=day who=elara do=think mood=neutral says=elara cam=close] "Sorry. Do I know you?"
[place=palace time=day who={h} do=bow mood=sad says={h} tone=calm cam=close] "No, princess. I only guard the door."`]],
 [['The rose',`[place=chapel time=day who=elara,cedric do=stand,stand mood=neutral,happy back=crowd cam=wide] She married him, and she smiled the whole day.
[place=garden time=dusk who=elara do=think mood=sad item=rose:red@elara cam=push] But every morning, she finds a red rose.
[place=garden time=dusk who=elara do=cry mood=sad fx=petals says=elara tone=crying cam=close] "Why does this make me cry?"`],
  ['It was him',`[place=village time=night who={h} do=sit mood=sad cam=wide] Years later, an old letter fell out of my coat.
[place=village time=night who={h} do=shock mood=shock item=letter@{h} fx=calm cam=close] It was in my own handwriting.
[place=village time=night who={h} do=stand mood=sad fx=drop tone=whisper cam=eyes] "You kissed her too. Do not look for her."`]]),
w('Every Lie Makes You Smaller','Every lie makes you smaller',
 `[place=street time=day who={h} do=walk mood=neutral back=many cam=low] In this town, every lie makes you smaller.
[place=school time=day who={h},rex do=stand,laugh mood=neutral,happy back=few cam=push] Rex lied about his homework. Now he needs a tiny chair.`,
 [['Mum is getting smaller',`[place=room time=day who={h},mum do=shock,wave mood=shock,happy at=frontleft,backright cam=push] This morning, my mum could not reach the door handle.
[place=room time=day who={h},mum do=stand,shrug mood=sad,happy show=all says=mum] "I'm fine, sweetie."
[place=room time=day who={h} do=shock mood=shock cam=close] And right there, she got smaller again.`],
  ['The mayor is a giant',`[place=plaza time=day who=mayor,{h} do=salute,lookup mood=happy,shock back=crowd backdo=clap cam=low] But our mayor is the tallest man in town.
[place=plaza time=day who=mayor do=stand mood=happy says=mayor] "Because I never lie."
[place=plaza time=night who={h} do=sneak mood=neutral back=none cam=side] So at night, I followed him home.`]],
 [['It was love',`[place=room time=night who={h},mum do=kneel,sad mood=sad,sad says=mum tone=whisper show=all] "I lied so you would not be scared."
[place=room time=night who={h},mum do=sit,sit mood=sad,happy cam=push] We are both sick. She never told me.
[place=room time=night who={h} do=stand mood=sad says={h} tone=crying cam=close] "I'm fine too, Mum."`],
  ['Somebody lies for everyone',`[place=basement time=night who={h} do=walk mood=shock cam=wide] Under the town, I found a very small door.
[place=basement time=night who={h},guard do=kneel,wave mood=shock,sad says=guard tone=whisper show=all] "I tell his lies for him."
[place=basement time=night who={h} do=stand mood=angry fx=drop cam=crash] So tomorrow, the whole town will hear the truth.`]]),
w('The Last One Awake Is Forgotten','The last person awake is forgotten',
 `[place=street time=night who={h} do=run mood=shock back=few backdo=run cam=low] In this town, the last person awake is forgotten.
[place=room time=night who={h} do=sleep mood=neutral cam=push] So at nine o'clock, everybody closes their eyes.`,
 [['The empty bed',`[place=room time=day who={h},dad do=point,shrug mood=shock,neutral cam=wide] One morning, there were two beds in my room.
[place=room time=day who={h},dad do=stand,think mood=sad,neutral says=dad show=all] "Strange. You never had a brother."
[place=room time=day who={h} do=sad mood=sad item=ball:red@{h} cam=close] Then whose red ball is this?`],
  ['The night guard',`[place=street time=night who=guard do=walk mood=neutral back=none cam=wide] One old man walks the streets every night.
[place=street time=night who={h},guard do=wave,stand mood=happy,sad says={h} show=all] "Who are you?"
[place=street time=night who=guard do=sad mood=sad says=guard tone=calm] "You ask me that every morning."`]],
 [['He did it for me',`[place=room time=night who=brother,{h} do=sit,sleep mood=sad,neutral cam=push] He stayed awake on purpose, so it would never be me.
[place=street time=night who={h} do=run mood=sad fx=rain cam=side] Tonight, I am not going to sleep.
[place=street time=night who={h},brother do=stand,wave mood=happy,happy fx=drop says={h} show=all] "I remember you."`],
  ['Nobody is asleep',`[place=street time=night who={h} do=sneak mood=shock back=none cam=low] So I opened one eye to see who is last.
[place=street time=blood who={h} do=shock mood=shock back=crowd backdo=stand cam=wide hold=1.6]
[place=street time=blood who={h} do=shock mood=shock tone=whisper cam=eyes] They were all standing at my window.`]]),
w('Your Phone Battery Is Your Life','Your phone battery is your life',
 `[place=street time=day who={h} do=walk mood=happy item=phone@{h} back=many cam=low] In this town, your phone battery is your life.
[place=room time=night who={h} do=shock mood=shock item=phone@{h} fx=number:4 cam=push] I woke up with four percent.`,
 [['One charger',`[place=room time=night who=girl,{h} do=wave,shock mood=happy,sad at=frontright,left cam=push] And my sister has the only charger.
[place=room time=night who=girl do=dance mood=happy says=girl tone=excited] "Say I'm the favourite child!"
[place=room time=night who={h} do=sit mood=angry fx=number:3 says={h} tone=whisper] "Never."`],
  ['The power is out',`[place=street time=storm who={h} do=run mood=shock fx=rain,lightning,number:3 back=many backdo=run cam=side] Then the lights went out in the whole town.
[place=plaza time=storm who=mayor,{h} do=point,shock mood=angry,shock fx=rain back=crowd backdo=shock says=mayor tone=shout show=all] "Turn everything off!"
[place=plaza time=storm who={h} do=shiver mood=sad fx=rain,number:2 cam=close] Two percent left.`]],
 [['She shares hers',`[place=room time=night who=girl,{h} do=stand,fall mood=sad,sad fx=number:1 cam=push] At one percent, she stopped laughing.
[place=room time=night who=girl,{h} do=kneel,sit mood=sad,happy fx=number:50 says=girl tone=crying show=all] "Take half of mine."
[place=room time=day who={h},girl do=laugh,laugh mood=happy,happy cam=push] Fine. She is the favourite child.`],
  ['Zero was a lie',`[place=street time=blood who={h} do=fall mood=sad fx=number:0,calm cam=low] Zero percent. I closed my eyes.
[place=street time=dream who={h} do=stand mood=shock fx=petals back=none cam=wide] Nothing happened.
[place=street time=dream who={h} do=turn mood=angry fx=drop cam=crash] So who has been scaring us all these years?`]]),
w('Rain Tells the Truth','When it rains, everybody must tell the truth',
 `[place=street time=storm who={h} do=walk mood=neutral fx=rain back=many backdo=run cam=low] In this town, nobody can lie in the rain.
[place=street time=storm who=mum,dad do=stand,shock mood=angry,shock fx=rain says=dad tone=scared show=all] "I burned the cake. I blamed the dog."`,
 [['A friend with an umbrella',`[place=school time=day who={h},rex do=stand,wave mood=neutral,happy cam=push] My best friend never leaves home without an umbrella.
[place=street time=day who=rex do=shrug mood=happy says=rex] "I just like umbrellas."
[place=street time=storm who={h},rex do=run,run mood=angry,shock fx=rain cam=side] Today, I hid it.`],
  ['The sunny house',`[place=street time=storm who={h} do=point mood=shock fx=rain cam=wide] But it never rains on one house.
[place=street time=storm who={h} do=sneak mood=neutral fx=rain,door cam=low] I knocked on the door.
[place=room time=day who=guard,{h} do=stand,shock mood=angry,shock says=guard tone=whisper show=all] "Close it. Before it hears us."`]],
 [['He saved me',`[place=street time=storm who=rex do=sad mood=sad fx=rain,calm says=rex tone=crying cam=close] "I'm not your friend."
[place=street time=storm who=rex,{h} do=stand,sad mood=sad,shock fx=rain says=rex tone=sad show=all] "I'm your brother."
[place=street time=storm who={h} do=shock mood=shock fx=rain,drop cam=crash] And it did not stop raining for a week.`],
  ['The rain is somebody',`[place=street time=storm who={h} do=lookup mood=shock fx=rain,giant cam=behind] Then I looked up.
[place=street time=storm who={h} do=shock mood=shock fx=rain,tears cam=wide] It was never rain.
[place=street time=storm who={h} do=stand mood=sad fx=rain says=spirit cam=low] "Will somebody finally ask me why I cry?"`]]),
w('Every Door Opens Once','You can open every door only once',
 `[place=street time=day who={h} do=stand mood=neutral fx=door back=few cam=wide] In this town, every door opens only once.
[place=street time=day who={h} do=run mood=shock back=many cam=side] So we live in houses with no doors, and climb through windows.`,
 [['Grandpa opened it',`[place=room time=day who=guard,{h} do=stand,shock mood=sad,shock fx=door cam=push] Yesterday, my grandpa opened the last door in town.
[place=room time=day who=guard do=stand mood=sad says=guard tone=calm] "I only wanted to see her again."
[place=room time=night who={h} do=shock mood=shock fx=door cam=close] He walked in. The door closed.`],
  ['A door that opens every night',`[place=street time=night who={h} do=stand mood=shock fx=door,calm cam=low] But the red door opens every single night.
[place=street time=night who={h},girl do=sneak,sneak mood=shock,shock fx=door cam=side] We waited behind a car to see who uses it.
[place=street time=blood who=hollow do=walk mood=angry fx=door back=none cam=wide] Something came out. It looked at its watch.`]],
 [['It opens from inside',`[place=street time=night who={h} do=kneel mood=sad fx=door cam=push] Every night I sat in front of that door.
[place=street time=dream who={h} do=shock mood=shock fx=door,petals cam=wide] And then somebody knocked from the other side.
[place=street time=dream who=guard,{h} do=wave,run mood=happy,happy fx=drop says=guard tone=happy show=all] "It opens once from each side!"`],
  ['We are inside',`[place=street time=blood who={h} do=run mood=shock fx=drop cam=side] I ran through the door before it closed.
[place=street time=day who={h} do=turn mood=shock back=many cam=wide] And I was standing on the same street.
[place=street time=day who={h} do=shock mood=shock back=crowd backdo=stand cam=eyes] So which side is the real one?`]]),
w('Gods Go to School Here','The gods go to school here',
 `[place=school time=day who=sola,raiko do=stand,sit mood=neutral,angry back=few cam=low] In this school, every student is a god.
[place=school time=day who={h},sola do=shrug,stand mood=sad,neutral fx=number:0 cam=push] Except me. My power level is zero.`,
 [['The test',`[place=arena time=day who=raiko,{h} do=laugh,shock mood=happy,shock back=crowd backdo=cheer cam=wide] Today is the test, and I have to fight Raiko.
[place=arena time=storm who=raiko do=powerup mood=angry fx=lightning,aura:blue@raiko says=raiko tone=shout] "Kneel, little human!"
[place=arena time=storm who=raiko,{h} do=strike,dodge mood=angry,shock fx=versus,aura:blue@raiko back=crowd backdo=cheer cam=low hold=1.6]`],
  ['The missing sun',`[place=school time=night who={h},raiko do=point,shock mood=shock,shock fx=redlight cam=wide] At noon, the sun went out.
[place=school time=night who=raiko do=shiver mood=shock says=raiko tone=scared] "Sola is gone. Without Sola, we lose our powers."
[place=castle time=night who={h} do=sneak mood=neutral back=none cam=low] But I never had any powers to lose.`]],
 [['Zero is not empty',`[place=arena time=storm who={h} do=stand mood=neutral fx=calm,number:0 says={h} tone=calm cam=eyes] "Zero is not empty."
[place=arena time=blood who={h} do=powerup mood=angry fx=drop,spirit:gold@{h},aura:gold@{h} cam=rise] The counter only has four numbers.
[place=arena time=blood who={h},raiko do=stand,kneel mood=angry,shock fx=aura:gold@{h},crowd,kneeling cam=low] And mine was ten thousand.`],
  ['Friends',`[place=castle time=night who=sola,{h} do=sad,stand mood=sad,neutral says=sola tone=sad show=all] "I'm tired of being the sun."
[place=castle time=night who={h},sola do=sit,sit mood=happy,sad cam=push] So I gave the sun god one day off.
[place=beach time=night who={h},sola,raiko do=dance,laugh,dance mood=happy,happy,happy fx=confetti cam=push] Best school trip ever.`]])]
export const any=(a,not)=>{const b=a.length>1?a.filter(x=>x!==not):a;return b[Math.floor(Math.random()*b.length)]}
export const idea=(o={})=>{const world=o.world||any(WORLDS);return {world,hero:o.hero||any(HEROES),problem:o.problem||any(world.problems),twist:o.twist||any(world.twists)}}
// The whole story as text. "ready" are the lines of the ready-made people.
export function write({world,hero,problem,twist},ready=[]){const t=[world.open,problem[1],twist[1]].join('\n').replaceAll('{h}',hero[0]).split('\n').map(l=>l.replace(/\bwho=([\w,]+)(?: do=([\w,]+))?(?: mood=([\w,]+))?/,(m,w,d,o)=>{const W=w.split(',');if(new Set(W).size===W.length)return m;const k=W.map((x,i)=>i).filter(i=>W.indexOf(W[i])===i),f=v=>v?.split(',').filter((_,i)=>k.includes(i)).join();return `who=${k.map(i=>W[i]).join()}${d?' do='+f(d):''}${o?' mood='+f(o):''}`})).join('\n')
 const need=ready.filter(l=>new RegExp(`\\b${l.split(' ')[0]}\\b`).test(t)).map(l=>'character: '+l)
 return `title: ${world.title}\n${need.join('\n')}${need.length?'\n':''}---\n${t}`}
