import {buildShower} from './shower/index.js'
import {buildWorld} from './world/index.js'

export function buildSet(room,refresh){
  return room===0?buildShower():buildWorld(room,refresh)
}
