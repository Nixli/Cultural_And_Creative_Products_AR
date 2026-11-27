"""Round hall, bracket sets, painted architraves and single south-facing plaque."""

from math import cos, hypot, pi, sin, tau

from config import COLUMNS, HALL_RADIUS, PLAQUE_CENTER, PLAQUE_SIZE, ROOFS, TERRACES
from geometry import Mesh, polar, radial


def bracket_tier(parent, materials, roof, hd):
    radius, eave = roof.rim
    support = roof.support
    overhang = radius-support
    frame = Mesh("Dougong"+roof.name, parent, materials)
    count = roof.brackets
    for k in range(count):
        a = (k+.5)*tau/count
        if not hd:
            frame.taper(a,0,support+.22,eave-1.95,.32,.88,.54,1.02,.33,"teal",caps=False)
            frame.taper(a,0,support+.63,eave-1.62,1.02,1.15,1.19,1.57,.28,"bracket",
                        caps=False,shift=.21)
            frame.taper(a,0,support+1.13,eave-1.34,.37,1.59,.53,2.15,.31,"teal",
                        caps=False,shift=.24)
            frame.taper(a,0,support+overhang*.53,eave-1.03,.83,overhang*.62,
                        1.09,overhang*.90,.40,"bracket",caps=False)
            continue
        # Lower bearing block, successive arching arms and the outward eave seat.
        frame.taper(a, 0, support+.10, eave-1.95, .29, .62, .55, .72, .28, "teal")
        frame.taper(a, 0, support+.36, eave-1.68, .82, .89, 1.05, 1.3, .25, "bracket",
                    shift=.23)
        frame.taper(a, 0, support+.78, eave-1.43, .33, 1.25, .43, 1.63, .25, "teal",
                    shift=.31)
        frame.taper(a, 0, support+1.34, eave-1.18, .99, 1.63, 1.20, 1.85, .24, "bracket",
                    shift=.25)
        frame.taper(a, 0, support+overhang*.62, eave-.94, .42, overhang*.76,
                    .54, overhang*.93, .24, "teal", shift=.07)
        frame.box(a, 0, support+overhang*.76, eave-.70, .91, overhang*.38, .18, "bracket")
        for side in (-1, 1):
            frame.taper(a, side*.36, support+.39, eave-1.48, .32, .43, .37, .53, .20, "teal")
            if hd:
                frame.taper(a, side*.52, support+1.46, eave-1.13, .30, .58, .41, .64, .22, "teal")
                frame.box(a, side*.4, support+1.76, eave-.89, .37, .19, .15, "trim")
    frame.finish()

    rafters = Mesh("Rafters"+roof.name, parent, materials)
    per_bracket = 4 if hd else 2
    for k in range(count*per_bracket):
        a = (k+.5)*tau/(count*per_bracket)
        rafters.taper(a, 0, radius-.75, eave-.65, .14, 1.17, .182, 1.36, .18, "teal", caps=False)
        if hd:
            rafters.box(a, 0, radius-.14, eave-.59, .13, .12, .105, "trim", caps=False)
    rafters.finish()


def painted_beams(parent, materials, hd):
    mesh = Mesh("PaintedBeams", parent, materials)
    rings = 120 if hd else 60
    for index, roof in enumerate(ROOFS):
        radius, eave = roof.support, roof.rim[1]
        lower = eave - 1.88 - roof.band
        high = eave - 1.88
        shell_floor = (24.15, 18.12, 11.76)[index]
        mesh.ring(((radius-.12, shell_floor), (radius-.12, high+.19)), rings, "soffit", smooth=True)
        mesh.ring(((radius-.025, lower), (radius-.025, high)), rings, "painted",
                  u_repeat=COLUMNS*2, smooth=True)
        edges = [(lower-.085,.13,"teal"), (high-.06,.049,"trim"), (high-.018,.15,"teal")]
        if hd:
            edges += [(lower+.018,.041,"trim"),(high+.16,.11,"bracket")]
        for z,h,material in edges:
            mesh.ring(((radius-.017, z), (radius+.063, z+.031), (radius+.063, z+h)),
                      rings, material, smooth=True)
        for i in range(COLUMNS*2):
            a = i*tau/(COLUMNS*2)
            mesh.box(a, 0, radius-.015, lower, .13, .094, roof.band, "teal", caps=False)
            if hd:
                mesh.box(a, 0, radius+.034, lower+.20, .042, .032, roof.band-.40, "trim", caps=False)
        if roof.name == "Lower":
            mesh.ring(((radius-.04, lower-.76), (radius-.04, lower-.12)), rings,
                      "painted", u_repeat=COLUMNS*3, smooth=True)
            mesh.ring(((radius-.04, lower-.85), (radius+.035, lower-.76)), rings, "trim", smooth=True)
    mesh.finish()


def build_enclosure(parent, materials, hd):
    sections = 96 if hd else 60
    deck = TERRACES[-1].top
    bottom = deck+.33
    eave = ROOFS[-1].rim[1]
    lintel = eave-4.18
    columns = Mesh("MainColumns", parent, materials)
    columns.ring(((0,deck+.03),(HALL_RADIUS+.96,deck+.03),
                  (HALL_RADIUS+.96,deck+.19),(HALL_RADIUS+.75,bottom),(0,bottom)),
                 sections,"stone_edge")
    for i in range(COLUMNS):
        angle = (i+.5)*tau/COLUMNS
        x, y, _ = polar(HALL_RADIUS, angle)
        n = 20 if hd else 10
        columns.ring(((.53,bottom),(.62,bottom+.11),(.62,bottom+.19),
                      (.48,bottom+.30)),n,"stone_edge",center=(x,y),smooth=True)
        columns.ring(((.423,bottom+.29),(.43,bottom+.48),(.415,lintel-1.2),
                      (.38,lintel+.49),(.44,lintel+.59)), n, "wood", center=(x,y), smooth=True,
                     u_repeat=2)
        columns.taper(angle, 0, HALL_RADIUS, lintel+.53, .80, .83, 1.01, 1.05, .21, "wood_dark")
        columns.box(angle, 0, HALL_RADIUS, lintel+.70, .94, .98, .23, "teal")
        if hd:
            columns.ring(((.457,bottom+.28),(.462,bottom+.37)),n,"trim",center=(x,y),smooth=True)
    columns.finish()

    doors = Mesh("MainDoors", parent, materials)
    grille = Mesh("WindowLattice", parent, materials)
    wall_radius = HALL_RADIUS*cos(pi/COLUMNS)
    doors.ring(((wall_radius-.59,bottom),(wall_radius-.59,lintel+.35),
                (0,lintel+.35)), sections,"wood_dark")
    for i in range(COLUMNS):
        a = i*tau/COLUMNS
        width = 2*HALL_RADIUS*sin(pi/COLUMNS)-.57
        low = bottom+.05
        panel_top = lintel+.39
        depth = .17
        doors.box(a, 0, wall_radius, low, width, .23, .24, "wood_dark")
        doors.box(a, 0, wall_radius, panel_top-.20, width, depth, .29, "wood")
        front = i in (0, 1, COLUMNS-1)
        for j in range(4):
            leaf = width/4
            x = (j-1.5)*leaf
            z1 = low+1.56
            z2 = panel_top-1.16
            if i == 0 and j in (1,2):
                doors.box(a,x,wall_radius-.45,low+.18,leaf+.055,.085,panel_top-low-1.06,"door_recess")
                doors.box(a,x,wall_radius+.025,panel_top-.95,leaf,.19,.12,"wood_dark")
                doors.box(a,x+(-.49 if j == 1 else .49)*leaf,wall_radius-.17,
                          low+.18,.28,.65,panel_top-low-1.07,"wood_dark")
                add_panel(grille,a,x,wall_radius-.016,panel_top-.83,panel_top-.27,leaf-.13)
                continue
            add_panel(grille, a, x, wall_radius-.032, z1, z2, leaf-.20)
            add_panel(grille, a, x, wall_radius-.016, panel_top-.91, panel_top-.27, leaf-.23)
            brick_face = [radial(a,x+dx*(leaf-.12)/2,wall_radius+.038,low+v)
                          for dx,v in ((-1,.23),(1,.23),(1,.95),(-1,.95))]
            doors.polygon(brick_face,"brick",((0,0),(1,0),(1,1),(0,1)))
            doors.box(a, x, wall_radius-.017, low+.95, leaf-.12, .11, .52, "wood")
            for dz, h in ((low+.22,.17), (z1-.07,.17), (z2-.09,.24), (panel_top-.32,.12)):
                doors.box(a, x, wall_radius+.033, dz, leaf, depth, h, "wood", caps=hd)
            place = x-leaf/2
            doors.box(a, place, wall_radius+.042, low+.15, .15, .23, panel_top-low-.22, "wood")
            for sign in (-1, 1):
                if hd or front:
                    doors.box(a, x+sign*(leaf/2-.116), wall_radius+.052, z1, .036, .08,
                              z2-z1, "trim", caps=False)
            for z in (z1+.016, z2-.051, low+1.08):
                if hd or front:
                    doors.box(a, x, wall_radius+.112, z, leaf-.33, .041, .036, "trim", caps=False)
            if hd and front:
                doors.round_end(a, x+.18, wall_radius+.21, low+1.25, .119,.154,.10,"trim",8)
                for height in (1.01, 1.39):
                    doors.box(a, x, wall_radius+.04, low+height, leaf-.32, .068, .061, "wood_dark")
        doors.box(a, width*.5, wall_radius+.037, low+.16, .17, .23, panel_top-low-.23, "wood")
    doors.finish()
    grille.finish()


def add_panel(mesh, angle, x, radius, bottom, top, width):
    points = [radial(angle, x+width*dx/2, radius, z)
              for dx,z in ((-1,bottom),(1,bottom),(1,top),(-1,top))]
    mesh.polygon(points, "lattice", ((0,0),(1,0),(1,1),(0,1)))


def plaque_outline(size, scale=1):
    width, height = size
    # The raised rectangular frame curves slightly at the shoulders and feet.
    corners = ((-.47,-.50),(.47,-.50),(.50,-.43),(.51,.44),(.47,.50),(.36,.53),
               (-.36,.53),(-.47,.50),(-.51,.44),(-.50,-.43))
    return [(x*width*scale,z*height*scale) for x,z in corners]


def brass_scroll(mesh, points, radius, angle, hd):
    segments = 16 if hd else 10
    for side in (-1, 1):
        for x,z in points:
            spirals = []
            for i in range(segments+1):
                t = i/segments
                angle2 = 1.42*tau*t
                px = x+side*.137*(1-.78*t)*cos(angle2)
                pz = z+.17*(1-.78*t)*sin(angle2)
                spirals.append((side*px, pz))
            for (x0,z0),(x1,z1) in zip(spirals, spirals[1:]):
                length = hypot(x1-x0,z1-z0)
                tx, tz = -(z1-z0)*.036/length, (x1-x0)*.036/length
                mesh.polygon([radial(angle, x+r*tx, radius, z+r*tz)
                              for x,z,r in ((x0,z0,1),(x0,z0,-1),(x1,z1,-1),(x1,z1,1))], "trim")


def plaque(parent, materials, hd):
    obj = Mesh("MainPlaque", parent, materials)
    _, y, z = PLAQUE_CENTER
    r = -y
    for x in (-.86,.86):
        obj.box(0,x,(r+ROOFS[0].support)/2, z+.96, .285, r-ROOFS[0].support+.39, .31, "wood_dark")
    contours = []
    for radius, scale in ((r-.18,.96),(r+.08,1.00),(r+.225,1.00),
                          (r+.285,.93),(r+.255,.79),(r+.148,.77)):
        contours.append([obj.point((x, -radius, z+dz)) for x,dz in plaque_outline(PLAQUE_SIZE,scale)])
    obj.face(tuple(reversed(contours[0])), "wood_dark")
    for band,(a,b) in enumerate(zip(contours,contours[1:])):
        for i in range(len(a)):
            j = (i+1)%len(a)
            obj.face((a[i],a[j],b[j],b[i]), "wood_dark" if band == 0 else "gold")
    width,height = PLAQUE_SIZE
    inside = plaque_outline(PLAQUE_SIZE,.77)
    obj.face(contours[-1],"plaque",[(.5+x/(width*.8),.5+h/(height*.84)) for x,h in inside])
    brass_scroll(obj, [(width*.426,z-.36*height+.118*height*i) for i in range(7)],
                 r+.279,0,hd)
    obj.finish()


def build_timber(parent, materials, hd):
    for roof in ROOFS:
        bracket_tier(parent, materials, roof, hd)
    painted_beams(parent, materials, hd)
    build_enclosure(parent, materials, hd)
    plaque(parent, materials, hd)
