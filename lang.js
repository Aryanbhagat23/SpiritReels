// The languages a story can be in. English has its own voice (voice/). The others share one more download (voice2/).
export const LANGS={en:'English',hi:'Hindi',es:'Spanish',fr:'French',it:'Italian',pt:'Portuguese'}
// How a story file may write it: "language: hindi", "language: hi" or in its own words
const ALSO={hindi:'hi','हिन्दी':'hi','हिंदी':'hi',spanish:'es','español':'es',espanol:'es',french:'fr','français':'fr',francais:'fr',italian:'it',italiano:'it',portuguese:'pt','português':'pt',portugues:'pt',brazilian:'pt',english:'en'}
export const langOf=(word,text='')=>{const w=(word||'').trim().toLowerCase();if(!w)return /[\u0900-\u097f]/.test(text)?'hi':'en';const l=Object.hasOwn(LANGS,w)?w:Object.hasOwn(ALSO,w)?ALSO[w]:'';if(!l)throw Error(`Unknown language "${word}". Use ${Object.values(LANGS).join(', ')}.`);return l}
// Who speaks in place of each English voice: [voice in voice2, how much higher or deeper it is played]. The numbers left are the English voices.
const cast=(girl,woman,boy,man)=>({1:[girl,1.08],3:[woman,1],4:[girl,1.2],5:[man,1.05],6:[boy,1.08],9:[man,.95],10:[man,.88]})
export const CASTS={hi:cast(0,1,2,3),es:cast(4,4,5,6),fr:{...cast(7,7,7,7),5:[7,.86],6:[7,.9],9:[7,.8],10:[7,.76]},it:cast(8,8,9,9),pt:cast(10,10,11,12)}
// The same short story in every language, to start from
export const EXAMPLES={hi:`title: लाल दरवाज़ा
language: hi
---
[place=street time=night who=leo do=walk fx=calm cam=wide] हर रात बारह बजे, मेरी गली में एक लाल दरवाज़ा आता है।
[place=street time=night who=leo,girl do=stand mood=shock says=girl cam=side] "जो इसे खोलता है, वह वापस नहीं आता।"
[place=street time=night who=leo do=stand mood=sad fx=door cam=low] कल रात मैंने उसके पीछे अपने भाई की आवाज़ सुनी।
[place=street time=blood who=hollow do=land fx=none cam=low hold=1.4]
[place=street time=blood who=hollow do=stand fx=none cam=crash] कोई उस दरवाज़े की रखवाली कर रहा था।
[place=street time=blood who=leo do=powerup mood=angry fx=drop,spirit:blue@leo,aura:blue@leo cam=rise] इसलिए मैंने अपनी ताकत को जगाया!
[place=street time=blood who=leo,hollow do=strike,hit mood=angry fx=versus,aura:blue@leo,slash cam=spin] और इस बार मैं नहीं रुका।
[place=street time=night who=leo do=turn mood=shock fx=giant,calm says=spirit cam=behind] "तुमने गलत दरवाज़ा खोल दिया।"`,
es:`title: La puerta roja
language: es
---
[place=street time=night who=leo do=walk fx=calm cam=wide] Cada noche, a las doce, aparece una puerta roja en mi calle.
[place=street time=night who=leo,girl do=stand mood=shock says=girl cam=side] "Nadie que la abre vuelve jamás."
[place=street time=night who=leo do=stand mood=sad fx=door cam=low] Anoche escuché a mi hermano detrás de ella.
[place=street time=blood who=hollow do=land fx=none cam=low hold=1.4]
[place=street time=blood who=hollow do=stand fx=none cam=crash] Algo la estaba vigilando.
[place=street time=blood who=leo do=powerup mood=angry fx=drop,spirit:blue@leo,aura:blue@leo cam=rise] Así que desperté mi poder.
[place=street time=blood who=leo,hollow do=strike,hit mood=angry fx=versus,aura:blue@leo,slash cam=spin] Y esta vez no me detuve.
[place=street time=night who=leo do=turn mood=shock fx=giant,calm says=spirit cam=behind] "Abriste la puerta equivocada."`,
fr:`title: La porte rouge
language: fr
---
[place=street time=night who=leo do=walk fx=calm cam=wide] Chaque nuit, à minuit, une porte rouge apparaît dans ma rue.
[place=street time=night who=leo,girl do=stand mood=shock says=girl cam=side] "Personne ne revient après l’avoir ouverte."
[place=street time=night who=leo do=stand mood=sad fx=door cam=low] Hier soir, j’ai entendu mon frère derrière elle.
[place=street time=blood who=hollow do=land fx=none cam=low hold=1.4]
[place=street time=blood who=hollow do=stand fx=none cam=crash] Quelque chose la gardait.
[place=street time=blood who=leo do=powerup mood=angry fx=drop,spirit:blue@leo,aura:blue@leo cam=rise] Alors, j’ai réveillé mon pouvoir.
[place=street time=blood who=leo,hollow do=strike,hit mood=angry fx=versus,aura:blue@leo,slash cam=spin] Et cette fois, je ne me suis pas arrêté.
[place=street time=night who=leo do=turn mood=shock fx=giant,calm says=spirit cam=behind] "Tu as ouvert la mauvaise porte."`,
it:`title: La porta rossa
language: it
---
[place=street time=night who=leo do=walk fx=calm cam=wide] Ogni notte, a mezzanotte, una porta rossa appare nella mia strada.
[place=street time=night who=leo,girl do=stand mood=shock says=girl cam=side] "Nessuno che la apre torna indietro."
[place=street time=night who=leo do=stand mood=sad fx=door cam=low] Ieri sera ho sentito mio fratello dietro di lei.
[place=street time=blood who=hollow do=land fx=none cam=low hold=1.4]
[place=street time=blood who=hollow do=stand fx=none cam=crash] Qualcosa la stava proteggendo.
[place=street time=blood who=leo do=powerup mood=angry fx=drop,spirit:blue@leo,aura:blue@leo cam=rise] Così ho risvegliato il mio potere.
[place=street time=blood who=leo,hollow do=strike,hit mood=angry fx=versus,aura:blue@leo,slash cam=spin] E questa volta non mi sono fermato.
[place=street time=night who=leo do=turn mood=shock fx=giant,calm says=spirit cam=behind] "Hai aperto la porta sbagliata."`,
pt:`title: A porta vermelha
language: pt
---
[place=street time=night who=leo do=walk fx=calm cam=wide] Toda noite, à meia-noite, uma porta vermelha aparece na minha rua.
[place=street time=night who=leo,girl do=stand mood=shock says=girl cam=side] "Ninguém que abre essa porta volta."
[place=street time=night who=leo do=stand mood=sad fx=door cam=low] Ontem à noite, ouvi meu irmão atrás dela.
[place=street time=blood who=hollow do=land fx=none cam=low hold=1.4]
[place=street time=blood who=hollow do=stand fx=none cam=crash] Alguma coisa estava guardando a porta.
[place=street time=blood who=leo do=powerup mood=angry fx=drop,spirit:blue@leo,aura:blue@leo cam=rise] Então eu despertei o meu poder.
[place=street time=blood who=leo,hollow do=strike,hit mood=angry fx=versus,aura:blue@leo,slash cam=spin] E dessa vez eu não parei.
[place=street time=night who=leo do=turn mood=shock fx=giant,calm says=spirit cam=behind] "Você abriu a porta errada."`}
