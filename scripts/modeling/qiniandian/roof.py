"""Circular roof shells, curved tube tiles, scalloped eaves and finial."""

from math import cos, hypot, sin, tau

from config import FINIAL_PROFILE, ROOFS
from geometry import Mesh, empty, polar, profile_at, radial


def roof_sections(roof, hd):
    outer = roof.rim[0] + .028
    inner = roof.profile[0][0]
    sections = 11 if hd else 7
    return [(r, profile_at(roof.profile,r)) for r in
            (inner+(outer-inner)*(1-i/sections)**1.32 for i in range(sections+1))]


def roof_surface(shell, roof, count, hd):
    outer, eave = roof.rim
    inner = roof.profile[0][0]
    # The top, outer drip edge and underside are separate meshes with hard junctions.
    angular_sections = 112 if hd else 64
    profile = roof_sections(roof,hd)
    travels = [0.]
    for (r0, z0), (r1, z1) in zip(profile, profile[1:]):
        travels.append(travels[-1]+hypot(r0-r1, z0-z1)/.56)
    shell.ring(profile, angular_sections, "pan", u_repeat=count, v_distances=travels, smooth=True)
    shell.ring(((outer-.26, eave-.56), (outer+.015, eave-.38), (outer+.052, eave-.20),
                (outer+.022, eave-.04), (outer-.055, eave+.015)), angular_sections, "eave", smooth=True)
    shell.ring(((outer-.22, eave-.549), (outer-.09, eave-.422)), angular_sections, "wood",
               u_repeat=48, smooth=True)
    shell.ring(((outer-.24, eave-.56), (outer-.24, eave-.50)), angular_sections, "trim", smooth=True)
    # Closed soffit runs behind the stepping brackets and into the supporting drum.
    shell.ring(((roof.support-.08, eave-1.16), (roof.support+.49, eave-1.09),
                (outer-.82, eave-.67), (outer-.24, eave-.56)), angular_sections, "soffit", smooth=True)
    shell.ring(((inner, profile[0][1]-.39), (inner, profile[-1][1])), angular_sections, "pan", smooth=True)


def tile_runs(tiles, roof, count, hd):
    heights = (0, .63, 1, .63, 0) if hd else (0, 1, 0)
    pitch = tau/count
    profile = roof_sections(roof,hd)
    travel = [0.]
    for (r0,z0),(r1,z1) in zip(profile,profile[1:]):
        travel.append(travel[-1]+hypot(r0-r1,z0-z1))
    for slot in range(count):
        angle = (slot+.5)*pitch
        rows = []
        for radius,z in profile:
            width = min(.40*pitch, .15/radius)
            tile_height = min(.096, .27*pitch*radius)
            rows.append([tiles.point(polar(radius, angle+width*(2*j/(len(heights)-1)-1),
                                           z+.008 + h*tile_height)) for j,h in enumerate(heights)])
        offset = (slot % 3)*.31
        for i, (a,b) in enumerate(zip(rows, rows[1:])):
            v0, v1 = travel[i]/.56+offset, travel[i+1]/.56+offset
            across = len(a)-1
            for j in range(across):
                u0, u1 = j/across, (j+1)/across
                tiles.face((a[j], a[j+1], b[j+1], b[j]), "tile",
                           ((u0, v0), (u1, v0), (u1, v1), (u0, v1)), smooth=True)


def drip_tiles(ends, roof, count, hd):
    radius, z = roof.rim
    pitch = tau/count
    width = min(radius*pitch*.70, .45)
    for i in range(count):
        a = (i+.5)*pitch
        if hd:
            ends.round_end(a, 0, radius+.122, z-.088, width, .26, .17, "eave", 9)
        else:
            points = [radial(a, width*.5*cos(j*tau/6), radius+.016,
                             z-.073+.132*sin(j*tau/6)) for j in range(6)]
            outline = [ends.point(point) for point in points]
            peak = ends.point(radial(a,0,radius+.126,z-.082))
            for j in range(6):
                ends.face((outline[j],outline[(j+1)%6],peak),"eave",smooth=True)
        # Pointed water-shedding tiles alternate with the circular caps.
        a += pitch*.50
        p = [radial(a, x, radius+dr, z+dz)
             for x, dr, dz in ((-.21*width,.09,-.13), (0,.16,-.39), (.21*width,.09,-.13),
                               (0,-.055,-.225), (0,-.045,-.13))]
        for ids in ((0,1,2),(1,0,3),(2,1,3),(0,2,4)):
            ends.polygon([p[j] for j in ids], "eave")


def build_roofs(parent, materials, hd):
    for roof in ROOFS:
        group = empty("Roof"+roof.name, parent)
        count = roof.hd_ridges if hd else roof.ar_ridges
        shell = Mesh("RoofShell"+roof.name, group, materials)
        roof_surface(shell, roof, count, hd)
        shell.finish()
        tiles = Mesh("RoofTiles"+roof.name, group, materials)
        tile_runs(tiles, roof, count, hd)
        tiles.finish()
        ends = Mesh("TileEnds"+roof.name, group, materials)
        drip_tiles(ends, roof, count, hd)
        ends.finish()

    finial = Mesh("GoldenFinial", parent, materials)
    sections = 48 if hd else 24
    stem,head = FINIAL_PROFILE[:7],FINIAL_PROFILE[7:]
    rounded_head = [head[0]]
    for (r0,z0),(r1,z1) in zip(head,head[1:]):
        for t in (.25,.75):
            rounded_head.append((r0+(r1-r0)*t,z0+(z1-z0)*t))
    rounded_head.append(head[-1])
    finial.ring((*stem,*rounded_head), sections, "gold", smooth=True, u_repeat=3)
    finial.ring(((.70, 35.59), (.71, 35.67), (.69, 35.73)), sections, "trim", smooth=True)
    finial.ring(((.50, 36.14), (.53, 36.17), (.52, 36.21)), sections, "trim", smooth=True)
    finial.ring(((1.18, 34.52), (1.17, 34.76), (1.10, 34.89), (1.08, 35.12),
                 (.98, 35.29), (.93, 35.52), (.69, 35.59)), sections, "eave", smooth=True)
    finial.ring(((1.178, 34.68), (1.182, 34.73), (1.17, 34.76)), sections, "trim", smooth=True)
    finial.ring(((.682, 35.57), (.84, 35.58), (.81, 35.70), (.72, 35.76), (.66, 35.75)),
                sections, "gold", smooth=True)
    finial.finish()
