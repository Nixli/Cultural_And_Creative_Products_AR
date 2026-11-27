"""Three marble terraces with eight stair flights per tier and open balustrades."""

from math import asin, cos, pi, sin, tau

from config import RAIL_PANELS, STAIR_ANGLES, TERRACES, TREADS
from geometry import Mesh, empty, polar, radial


def flights(tier):
    width = tier.stair_width
    shoulder = asin((width*.84+2.35)/tier.radius)
    return sorted([(0.,width,True),(pi,width,True),
                   *((angle,width*.48,False) for angle in (pi/2,3*pi/2,shoulder,
                                                          pi-shoulder,pi+shoulder,tau-shoulder))])


def terrace_body(mesh, tier, inner_radius, hd):
    r, bottom, z = tier.radius, tier.base, tier.top
    segments = 160 if hd else 80
    for profile, mat in (
        (((0,bottom),(r+.16,bottom),(r+.16,bottom+.10),
          (r+.035,bottom+.18),(r+.035,bottom+.30),(r-.14,bottom+.39)), "stone_edge"),
        (((r-.14,bottom+.39),(r-.18,bottom+.53),(r-.21,z-.38),(r-.09,z-.26)), "marble"),
        (((r-.09,z-.26),(r+.032,z-.19),(r+.16,z-.135),(r+.16,z-.046),(r-.06,z)),
         "stone_edge"),
        (((r-.06,z),(r-.68,z),(r-1.28,z)), "marble"),
    ):
        mesh.ring(profile,segments,mat,u_repeat=round(r*2.5),smooth=True)
    mesh.ring(((r-1.28,z),(inner_radius,z)),segments,"paving",planar=True)
    for dz in ((.59,1.02,1.48) if hd else (.59,1.48)):
        rt = r-.195 + (.04 if dz > 1.40 else 0)
        mesh.ring(((rt,bottom+dz),(rt+.005,bottom+dz+.018)),segments,"stone_dark",smooth=True)
    panels = round(r*2)
    for i in range(panels):
        for j,(z0,z1) in enumerate(((.45,.59),(.60,1.02),(1.04,1.46),(1.50,1.57))):
            if not hd and j in (0,3):
                continue
            a = (i+(j%2)*.5)*tau/panels
            rr = r-.15 if j >= 2 else r-.17
            mesh.polygon([radial(a, x, rr, bottom+zv) for x,zv in ((-.012,z0),(.012,z0),(.012,z1),(-.012,z1))],
                         "stone_dark")


def railing_arcs(tier):
    r = tier.radius-.63
    openings = [(a, asin((w*.50+.13)/r)) for a,w,_ in flights(tier)]
    arcs = []
    for (a, da), (b, db) in zip(openings, openings[1:]+[(tau,openings[0][1])]):
        arcs.append((a+da,b-db))
    lengths = [(b-a)*r for a,b in arcs]
    quotas = [length/sum(lengths)*RAIL_PANELS for length in lengths]
    allocations = [int(n) for n in quotas]
    missing = RAIL_PANELS-sum(allocations)
    for i in sorted(range(len(arcs)),key=lambda k: quotas[k]-allocations[k],reverse=True)[:missing]:
        allocations[i] += 1
    return [(a,b,n) for (a,b),n in zip(arcs,allocations)]


def rail_panel(mesh, angle, length, radius, z, hd):
    mesh.box(angle,0,radius,z+.08,length,.235,.22,"stone_edge",caps=False)
    mesh.box(angle,0,radius,z+.69,length,.22,.122,"stone_edge",caps=False)
    if not hd:
        mesh.taper(angle,0,radius,z+.28,length*.23,.154,length*.35,.154,.435,
                   "stone_edge",caps=False)
        return
    for side in (-1,1):
        x = side*length*.31
        mesh.taper(angle,x,radius,z+.28,length*.20,.152,length*.28,.151,.435,
                   "marble",caps=False)
    mesh.box(angle,0,radius,z+.28,length*.144,.145,.28,"marble",caps=False)
    mesh.taper(angle,0,radius,z+.548,length*.145,.145,length*.22,.145,.14,
               "stone_edge",caps=False)


def rail_post(mesh, angle, x, r, z, hd):
    if not hd:
        mesh.taper(angle,x,r,z,.28,.29,.24,.25,.86,"stone_edge",caps=False)
        mesh.taper(angle,x,r,z+.86,.24,.25,.145,.16,.205,"stone_edge",caps=False)
        mesh.polygon([radial(angle,x+dx*.073,r+dr*.08,z+1.065)
                      for dx,dr in ((-1,1),(1,1),(1,-1),(-1,-1))],"stone_edge")
        return
    mesh.taper(angle,x,r,z,.31,.322,.267,.275,.16,"stone_edge",caps=False)
    mesh.box(angle,x,r,z+.155,.25,.25,.69,"marble",caps=False)
    mesh.taper(angle,x,r,z+.81,.27,.265,.278,.275,.10,"stone_edge",caps=False)
    mesh.taper(angle,x,r,z+.875,.251,.260,.14,.16,.19,"stone_edge")


def build_rails(mesh, tier, hd):
    r = tier.radius-.63
    for a,b,n in railing_arcs(tier):
        for i in range(n+1):
            rail_post(mesh,a+(b-a)*i/n,0,r,tier.top,hd)
        for i in range(n):
            angle = a+(b-a)*(i+.5)/n
            panel_radius = r*cos((b-a)/(2*n))
            panel_length = 2*r*sin((b-a)/(2*n))
            rail_panel(mesh,angle,panel_length,panel_radius,tier.top,hd)
            if hd and i%2 == 0:
                # Shallow drip spouts below alternate posts, with stone bodies.
                mesh.taper(angle,0,tier.radius+.018,tier.top-.44,.22,.46,.161,.48,.23,
                           "stone_edge",shift=.12)


def stair_solid(mesh, angle, x0, x1, r_top, r_bottom, bottom, top, hd):
    step_height = (top-bottom)/TREADS
    run = (r_bottom-r_top)/TREADS
    for i in range(TREADS):
        outer, inner = r_bottom-i*run, r_bottom-(i+1)*run
        low, high = bottom+i*step_height,bottom+(i+1)*step_height
        mesh.polygon([radial(angle,x,outer,z) for x,z in ((x0,low),(x1,low),(x1,high),(x0,high))],
                     "stone_dark")
        mesh.polygon([radial(angle,x,r,high) for x,r in ((x0,outer),(x1,outer),(x1,inner),(x0,inner))],
                     "stone_edge")
        if hd:
            for side,x in ((0,x0),(1,x1)):
                ring = [radial(angle,x,r,z) for r,z in ((outer,bottom),(outer,high),(inner,high),(inner,bottom))]
                mesh.polygon(ring if side else list(reversed(ring)),"stone_edge")


def slope(mesh, angle,x0,x1, outer,inner, bottom,top,material,base):
    # Rectangle aligned along the stair run with an upper face and thick side slabs.
    outer_base,inner_base = base
    lower = [radial(angle,x,r,z) for x,r,z in ((x0,outer,outer_base),(x1,outer,outer_base),
                                              (x1,inner,inner_base),(x0,inner,inner_base))]
    upper = [radial(angle,x,r,z) for x,r,z in ((x0,outer,bottom),(x1,outer,bottom),
                                              (x1,inner,top),(x0,inner,top))]
    rows = [[mesh.point(p) for p in row] for row in (lower,upper)]
    a,b = rows
    mesh.face(b,material,((0,0),(1,0),(1,1),(0,1)))
    for i in range(4):
        j = (i+1)%4
        mesh.face((a[i],a[j],b[j],b[i]),"stone_edge")


def steps(geometry, ramps, tier, hd):
    r, bottom, top = tier.radius, tier.base, tier.top
    for angle, width, central in flights(tier):
        r_in = r-.20
        r_out = r_in+tier.stair_run
        half = width*.5
        ramp_width = width*.301
        if central:
            for x0,x1 in ((-half,-ramp_width/2),(ramp_width/2,half)):
                stair_solid(geometry,angle,x0,x1,r_in,r_out,bottom,top,hd)
            slope(ramps,angle,-ramp_width/2,ramp_width/2,r_out+.025,r_in-.025,
                  bottom+.085,top+.085,tier.relief,(bottom,bottom))
            for x in (-ramp_width/2,ramp_width/2):
                slope(ramps,angle,x-.055,x+.055,r_out+.03,r_in-.035,
                      bottom+.12,top+.12,"stone_edge",(bottom+.03,top+.03))
        else:
            stair_solid(geometry,angle,-half,half,r_in,r_out,bottom,top,hd)

        for x in (-half,half):
            slope(geometry,angle,x-.135,x+.135,r_out+.075,r_in-.58,
                  bottom+.20,top+.20,"stone_edge",(bottom,bottom))
            slope(geometry,angle,x-.115,x+.115,r_out+.075,r_in-.58,
                  bottom+.88,top+.88,"stone_edge",(bottom+.75,top+.75))
            fractions = (0,.34,.67,1) if hd else (0,.5,1)
            for t in fractions:
                radius = r_out+(r_in-r_out)*t
                height = bottom+(top-bottom)*t
                rail_post(geometry,angle,x,radius,height,hd)


def build_platform(root, materials, hd):
    parent = empty("MarblePlatform",root)
    rails = Mesh("Balustrades",parent,materials)
    stairs = Mesh("Stairs",parent,materials)
    ramps = Mesh("ImperialRamp",parent,materials)
    for i,tier in enumerate(TERRACES):
        mesh = Mesh("Platform"+tier.name,parent,materials)
        inner = TERRACES[i+1].radius-.5 if i+1<len(TERRACES) else 0
        terrace_body(mesh,tier,inner,hd)
        mesh.finish()
        build_rails(rails,tier,hd)
        steps(stairs,ramps,tier,hd)
    rails.finish()
    stairs.finish()
    ramps.finish()
