// People who are ready to use. Everyone is our own design. media/ready3.jpg has their pictures in this order (node test/ready.mjs draws it).
export const READY=[
['Gods',[
 'sola skin=tan hair=yellow tips=orange style=flame eyes=orange wear=divine top=white legs=white shoes=yellow accent=yellow extra=sunring,marks,shine voice=god',
 'raiko skin=blue hair=white tips=cyan style=spiky eyes=cyan wear=battle top=navy legs=navy accent=cyan extra=orbs,shine,horns voice=villain',
 'tsuki skin=light hair=purple tips=pink style=flow eyes=purple wear=kimono top=navy legs=navy accent=pink hat=tiara extra=ribbon,lashes,thirdeye voice=goddess',
 'gorr skin=red hair=black tips=red style=long eyes=yellow wear=dragon top=black legs=black accent=yellow extra=shoulders,horns,marks,cape voice=monster',
 'maris skin=brown hair=cyan tips=white style=flow eyes=cyan wear=toga top=cyan legs=white shoes=white accent=white hat=laurel extra=ribbon,marks,lashes voice=goddess',
 'umbra skin=grey hair=black tips=purple style=flame eyes=purple wear=royal top=black legs=black accent=purple extra=orbs,cape,shine voice=ghost',
 'verda skin=dark hair=green tips=yellow style=bob eyes=green wear=divine top=green legs=green accent=yellow hat=laurel extra=lashes,ribbon,thirdeye voice=goddess',
 'ignis skin=tan hair=red tips=yellow style=mohawk eyes=red wear=battle top=red legs=black accent=orange extra=sunring,shoulders,scar,shine voice=tough']],
['Heroes and villains',[
 'shin skin=light hair=black tips=red style=messy eyes=red wear=ninja top=black legs=black accent=red extra=scarf,mask voice=boy',
 'aria skin=peach hair=blond style=long eyes=blue wear=armor top=grey legs=navy accent=yellow extra=lashes,cape voice=woman',
 'vex skin=grey hair=purple tips=black style=spiky eyes=red wear=royal top=purple legs=black accent=yellow extra=smirk,scar voice=villain',
 'orin skin=tan hair=brown style=short eyes=brown wear=armor top=yellow legs=brown accent=red hat=helmet extra=beard size=big voice=man',
 'bolt skin=grey style=none eyes=cyan wear=armor top=cyan legs=grey shoes=black accent=cyan extra=antennas,shine voice=robot',
 'rot skin=green hair=black style=messy eyes=yellow wear=plaid top=brown legs=grey extra=scar voice=monster']],
['Every day',[
 'ren skin=peach hair=black style=messy eyes=brown wear=student top=navy legs=navy accent=red voice=boy',
 'yumi skin=light hair=pink style=twin eyes=pink wear=sport top=white legs=navy accent=pink extra=lashes,blush voice=girl',
 'pip skin=tan hair=orange style=curly eyes=green wear=overalls top=yellow legs=blue extra=freckles,blush size=small voice=little',
 'rosa skin=brown hair=brown style=flow eyes=brown wear=dress top=pink legs=white accent=yellow hat=tiara extra=lashes,blush voice=girl',
 'otto skin=peach hair=white style=short eyes=blue wear=plaid top=green legs=brown extra=beard,glasses voice=grandpa',
 'ada skin=dark hair=grey style=bun eyes=brown wear=blouse top=purple legs=black extra=glasses,lashes voice=grandma',
 'cole skin=dark hair=black style=short eyes=brown wear=police top=blue legs=navy hat=police voice=man',
 'basil skin=peach hair=brown style=short eyes=green wear=plain top=white legs=grey hat=chef extra=smirk size=big voice=man']],
['Old kingdom',[
 'aldric skin=peach hair=grey style=long eyes=blue wear=royal top=red legs=brown shoes=brown accent=yellow hat=regal extra=beard,cape,fur size=big voice=old',
 'maren skin=light hair=brown style=bun eyes=green wear=gown top=purple legs=white accent=yellow hat=regal extra=lashes,fur voice=grandma',
 'elara skin=light hair=blond style=flow eyes=blue wear=gown top=pink legs=white accent=yellow hat=tiara extra=lashes,blush voice=girl',
 'rowan skin=tan hair=brown style=messy eyes=brown wear=knight top=blue legs=grey shoes=grey accent=white extra=cape voice=boy',
 'tobin skin=peach hair=brown style=messy eyes=green wear=tunic top=brown legs=grey shoes=brown accent=green extra=freckles voice=boy',
 'bess skin=brown hair=black style=pony eyes=brown wear=maiden top=green legs=brown shoes=brown accent=yellow extra=lashes,blush voice=woman',
 'cedric skin=light hair=black style=long eyes=purple wear=royal top=black legs=black accent=purple hat=feather extra=smirk,cape,fur voice=villain',
 'bram skin=dark hair=black style=short eyes=brown wear=knight top=red legs=grey shoes=grey accent=yellow hat=knight size=big voice=tough']],
['Animals',[
 'babbar animal=lion wear=tunic top=#9a7a55 legs=brown shoes=brown accent=red extra=neckcloth,patches,tail voice=man',
 'sultan animal=lion wear=royal top=#4a1030 legs=black shoes=black accent=yellow extra=chain,shades,tail voice=man',
 'rani animal=lion style=none wear=gown top=pink legs=white accent=yellow hat=tiara extra=lashes,chain,tail voice=woman',
 'chotu animal=lion style=none wear=overalls top=red legs=blue shoes=white size=small extra=tail voice=little',
 'biscuit animal=cat wear=hoodie top=red legs=navy shoes=white accent=yellow size=small extra=tail voice=villain',
 'naagesh animal=cobra wear=plain top=#e9e2d0 sleeves=short accent=orange extra=neckcloth,patches voice=old',
 'bhujang animal=cobra wear=suit top=purple accent=yellow hat=top extra=chain voice=villain',
 'gutru animal=pigeon wear=plain top=#d9dfe8 legs=grey accent=red hat=waiter extra=apron,bowtie voice=kid',
 'kaptan animal=pigeon wear=suit top=black legs=black accent=yellow extra=chain,shades voice=tough']]]
export const ALL=READY.flatMap(([,l])=>l)
export const nameOf=l=>l.split(' ')[0]
// the place of a picture in media/ready3.jpg, eight in a row
export const ROWS=Math.ceil(ALL.length/8)
export const picOf=i=>`${i%8*100/7}% ${Math.floor(i/8)*100/(ROWS-1)}%`
