export const rooms=['공동 샤워실','2수용동 복도','6호실','운동장','관구실','취사장','독거실','상담실','의무실']
export const saveKey='dongjin:investigation:1'

export function readSave(){
  try{
    const saved=JSON.parse(localStorage.getItem(saveKey))
    if(saved&&Number.isInteger(saved.room)&&rooms[saved.room]&&Array.isArray(saved.log)&&Array.isArray(saved.files))return saved
  }catch{}
  return null
}
