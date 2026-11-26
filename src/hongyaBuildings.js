import { prepareBuilding } from './hongyaGeometry.js'

// Stories run bottom to top. Each row describes height, facade, projection of
// the balcony, roof type, lighting, and an optional upper-story setback.
const hillside = [
  { id:'west-bank', region:'west', distance:'far', origin:[343,432], width:108, depth:28, stilts:11, floors:[
    [19,'shop',5,'shed',.59],[23,'house',0,null,.42],[24,'gallery',4,'hip',.59],
  ] },
  { id:'west-gable', region:'west', distance:'far', origin:[405,433], width:92, depth:42, stilts:17, floors:[
    [19,'shop',5,'shed',.65],[25,'house',0,null,.51],[25,'open',5,null,.70],[26,'house',0,'cross-gable',.75,11],
  ] },
  { id:'west-ledges', region:'west', distance:'far', origin:[473,434], width:94, depth:40, stilts:22, floors:[
    [22,'house',4,'shed',.56],[27,'gallery',5,null,.63],[29,'house',0,'gable',.65],[29,'house',0,'porch',.55,17],
  ] },
  { id:'ridge-gallery', region:'central', distance:'far', origin:[723,367], width:185, depth:64, stilts:52, floors:[
    [21,'open',7,null,.47],[32,'house',4,'shed',.53],[33,'gallery',7,null,.63],[29,'house',3,'hip',.74,15],
  ] },
  { id:'mid-slope-gable', region:'central', origin:[556,446], width:118, depth:47, stilts:20, floors:[
    [25,'shop',5,'shed',.61],[29,'house',0,null,.48],[32,'gallery',7,null,.65],[34,'house',0,'gable',.75,10],
  ] },
  { id:'upper-tower', region:'tower', origin:[803,423], width:137, depth:105, stilts:32, floors:[
    [31,'house',9,null,.62],[33,'gallery',9,'shed',.84],[35,'house',0,null,.64],
    [33,'open',13,'corner',.91],[36,'gallery',10,null,.84],[33,'house',5,null,.62],
    [28,'open',13,'corner',1],[28,'house',0,'hip',.74,26],
  ] },
  { id:'east-return', region:'tower', origin:[852,435], width:113, depth:104, stilts:31, floors:[
    [28,'shop',7,null,.85],[30,'gallery',10,'corner',1],[33,'house',0,null,.60],
    [28,'gallery',9,'corner',.89,12],[30,'open',8,'hip',.83,23],
  ] },
  { id:'central-overhang', region:'central', origin:[693,435], width:165, depth:78, stilts:20, floors:[
    [25,'shop',8,'porch',.74],[31,'house',5,null,.66],[30,'gallery',13,'shed',.93],
    [31,'gallery',13,null,.85],[31,'house',2,'hip',.87],
  ] },
  { id:'river-gable', region:'forecourt', origin:[603,448], width:91, depth:38, stilts:19, floors:[
    [21,'shop',5,null,.91],[29,'house',3,'cross-gable',.96],
  ] },
  { id:'river-pavilions', region:'forecourt', origin:[465,447], width:126, depth:29, stilts:9, floors:[
    [22,'shop',5,'shed',.69],[20,'gallery',4,'porch',.74,16],
  ] },
  { id:'forecourt-hall', region:'forecourt', origin:[744,452], width:117, depth:39, stilts:12, floors:[
    [25,'shop',6,null,.87],[27,'house',3,'cross-gable',.93,10],
  ] },
]

export const buildings = hillside.map(prepareBuilding)

export const lightSources = [
  { x:296, width:15, strength:.34, tone:'amber' },
  { x:389, width:22, strength:.55, tone:'copper' },
  { x:458, width:25, strength:.51, tone:'amber' },
  { x:550, width:30, strength:.67, tone:'copper' },
  { x:617, width:35, strength:.79, tone:'amber' },
  { x:693, width:15, strength:.46, tone:'red' },
  { x:752, width:26, strength:.87, tone:'amber' },
  { x:828, width:37, strength:.94, tone:'amber' },
  { x:894, width:20, strength:.52, tone:'blue' },
  { x:940, width:22, strength:.48, tone:'copper' },
]
