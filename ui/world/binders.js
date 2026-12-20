export const shelfRecords=[[33,'가석방'],[43,'옛명부'],[37,'재배정'],[44,'판결문'],[45,'당직보고'],[46,'복도영상'],[47,'진술서'],[48,'대출표']]
export const bindingColor=i=>[0x294953,0x294953,0x744738,0x77382d,0x414852,0x294953,0x294953,0x77382d][i]

export function spineLabel(k,i){
  const [,title]=shelfRecords[i]
  return k.texture(128,576,c=>{
    c.fillStyle='#ece6d0';c.fillRect(0,0,128,576)
    c.fillStyle='#793528';c.fillRect(0,0,128,69)
    c.fillStyle='#fff4df';c.font='46px Record';c.textAlign='center';c.fillText(String(i+1),64,51)
    c.fillStyle='#213132';c.font='75px Record'
    Array.from(title).forEach((s,j)=>c.fillText(s,64,164+j*86))
  })
}
