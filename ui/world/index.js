import {dress,workLights} from './dressing.js'
import {building} from './building.js'
import {equip} from './fixtures.js'
import {stationery} from './paper.js'
import {hall} from './hall.js'
import {cell,solitary} from './cells.js'
import {office,counsel,infirmary} from './offices.js'
import {kitchen} from './kitchen.js'
import {yard} from './yard.js'

const rooms=[null,hall,cell,yard,office,kitchen,solitary,counsel,infirmary]
export function buildWorld(room,refresh){
  const b=building(room)
  b.refresh=refresh
  Object.assign(b,equip(b),stationery(b))
  rooms[room](b)
  dress(b)
  workLights(b)
  return b.finish()
}
