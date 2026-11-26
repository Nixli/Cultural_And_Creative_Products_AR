import { prepareLevel } from './yellowCraneGeometry.js'

// Data measured as proportions of the supplied front model and drawing.
// Body: half width, half depth, chamfer. Roof: overhang, rise, curl,
// projection of the dominant front bay, inner ridge relative to the wall.
export const craneLevels = [
  { id:1, floor:4, eaves:93, body:[132,110,29], roof:[58,34,14,14,.66] },
  { id:2, floor:124, eaves:195, body:[111,92,27], roof:[30,27,14,11,.65] },
  { id:3, floor:223, eaves:255, body:[109,91,29], roof:[33,22,16,11,.69] },
  { id:4, floor:278, eaves:315, body:[103,88,27], roof:[34,22,15,12,.63] },
  { id:5, floor:339, eaves:375, body:[94,80,26], roof:[36,33,15,10,.21] },
].map(prepareLevel)
