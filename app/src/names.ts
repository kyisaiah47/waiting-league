const ANY=/(fuck|shit|cunt|nigg|fagg|pukimak|kontol|memek|bitch|hitler)/i,WORD=/(^|[^\p{L}])(rape|rapist|nazi|whore|slut|dick|cock|porn|babi|sial|sialan|anjing|bodoh|bangsat|celaka|ass|arse|asshole|arsehole|bastard|wanker|twat|piss|prick|tits?|penis|vagina|retard|bollock|crap)(?:s|es|ed)?($|[^\p{L}])/iu
/** A link written out in words, such as "pets dot com". */
const SPELT=/(^|[^\p{L}])(?:(?:dot|titik)[\s.-]*(?:com|net|org|info)|\((?:dot|titik)\)[\s.-]*\p{L}{2,4})($|[^\p{L}])/iu
/** Undoes simple disguises: digits for letters, marks inside a word, and a word spelt out one letter at a time. Whole words are never joined. */
const plain=(s:string)=>s.replace(/(?<=\p{L})[013457]|[013457](?=\p{L})/gu,d=>({0:'o',1:'i',3:'e',4:'a',5:'s',7:'t'} as Record<string,string>)[d])
  .replace(/(?<=\p{L})[-.!&]+(?=\p{L})/gu,'').replace(/(?<!\p{L})(?:\p{L}[^\p{L}]+){2,}\p{L}(?!\p{L})/gu,m=>m.replace(/[^\p{L}]/gu,''))
const rude=(s:string)=>[s,plain(s)].some(x=>ANY.test(x)||WORD.test(x))
/** Why a name was refused, without repeating it. */
export const nameNo=(x:unknown,whose:string,max:number)=>(String(x??'').match(/[\p{L}\p{N}]/gu)??[]).length<2?`Please give ${whose} a name, 2 to ${max} letters.`:'That name can’t be used here. Please try another one.'
/** Cleans a typed name. Returns '' when it can't be used. */
export function clean(x:unknown,max=18){
  const s=String(x??'').normalize('NFKC').replace(/[^\p{L}\p{M}\p{N} '’&.!-]/gu,'').replace(/\s+/g,' ').trim().slice(0,max).trim()
  return s.length<2||rude(s)||/\w\.\w{2,}/.test(s)||(s.match(/\p{N}/gu)??[]).length>4?'':s   // more than four digits could be a phone number
}

/** Cleans one typed sentence. Returns '' when it can't be used: rude words, links, @names or anything like a phone number. */
export function sentence(x:unknown,max=90){
  const raw=String(x??'').normalize('NFKC'),s=raw.replace(/[^\p{L}\p{M}\p{N} '’&.,!?:;()-]/gu,'').replace(/\s+/g,' ').trim().slice(0,max).trim()
  return !s||/[@#<>/\\]|www|https?:/i.test(raw)||rude(s)||SPELT.test(plain(s))||/\p{L}\.\p{L}{2,}/u.test(s)||(s.match(/\p{N}/gu)??[]).length>4?'':s
}
