const ANY=/(fuck|shit|cunt|nigg|fagg|pukimak|kontol|memek|bitch|hitler)/i,WORD=/(^|[^\p{L}])(rape|nazi|whore|slut|dick|cock|porn|babi|sial|anjing)s?($|[^\p{L}])/iu
/** Why a name was refused, without repeating it. */
export const nameNo=(x:unknown,whose:string,max:number)=>(String(x??'').match(/[\p{L}\p{N}]/gu)??[]).length<2?`Please give ${whose} a name, 2 to ${max} letters.`:'That name can’t be used here. Please try another one.'
/** Cleans a typed name. Returns '' when it can't be used. */
export function clean(x:unknown,max=18){
  const s=String(x??'').normalize('NFKC').replace(/[^\p{L}\p{M}\p{N} '’&.!-]/gu,'').replace(/\s+/g,' ').trim().slice(0,max).trim()
  return s.length<2||ANY.test(s.replace(/[^\p{L}]/gu,''))||WORD.test(s)||/\w\.\w{2,}/.test(s)||(s.match(/\p{N}/gu)??[]).length>4?'':s   // more than four digits could be a phone number
}

/** Cleans one typed sentence. Returns '' when it can't be used: rude words, links, @names or anything like a phone number. */
export function sentence(x:unknown,max=90){
  const raw=String(x??'').normalize('NFKC'),s=raw.replace(/[^\p{L}\p{M}\p{N} '’&.,!?:;()-]/gu,'').replace(/\s+/g,' ').trim().slice(0,max).trim()
  return !s||/[@#<>/\\]|www|https?:/i.test(raw)||ANY.test(s.replace(/[^\p{L}]/gu,''))||WORD.test(s)||/\p{L}\.\p{L}{2,}/u.test(s)||(s.match(/\p{N}/gu)??[]).length>4?'':s
}
