"""Small mesh primitives with explicit UVs and batched semantic objects."""

from math import cos, sin, tau

import bpy

from config import SCALE


def polar(radius, angle, height=0):
    return (radius * sin(angle), -radius * cos(angle), height)


def radial(angle, tangent, radius, height):
    return (radius * sin(angle) + tangent * cos(angle),
            -radius * cos(angle) + tangent * sin(angle), height)


def profile_at(profile, t):
    """Interpolate height as a function of radius with bounded cubic tangents."""
    if t <= profile[0][0]:
        return profile[0][1]
    if t >= profile[-1][0]:
        return profile[-1][1]
    for i, ((r0, z0), (r1, z1)) in enumerate(zip(profile, profile[1:])):
        if t > r1:
            continue
        before = profile[max(0, i - 1)]
        after = profile[min(len(profile) - 1, i + 2)]
        m0 = (z1 - before[1]) / (r1 - before[0])
        m1 = (after[1] - z0) / (after[0] - r0)
        u = (t - r0) / (r1 - r0)
        return ((2*u**3 - 3*u**2 + 1)*z0 + (u**3 - 2*u**2 + u)*m0*(r1-r0)
                + (-2*u**3 + 3*u**2)*z1 + (u**3 - u**2)*m1*(r1-r0))


def empty(name, parent=None, point=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.location = tuple(component * SCALE for component in point)
    obj.empty_display_size = .014
    return obj


class Mesh:
    def __init__(self, name, parent, materials):
        self.name = name
        self.parent = parent
        self.materials = materials
        self.vertices = []
        self.faces = []
        self.styles = []

    def point(self, value):
        self.vertices.append(value)
        return len(self.vertices) - 1

    def face(self, indices, material, uv=None, smooth=False):
        if uv is None:
            uv = self.planar_uv(indices)
        self.faces.append(tuple(indices))
        self.styles.append((material, uv, smooth))

    def planar_uv(self, indices):
        a, b, c = (self.vertices[i] for i in indices[:3])
        u = tuple(y-x for x, y in zip(a, b))
        v = tuple(y-x for x, y in zip(b, c))
        normal = (u[1]*v[2] - u[2]*v[1], u[2]*v[0] - u[0]*v[2], u[0]*v[1] - u[1]*v[0])
        axis = max(range(3), key=lambda i: abs(normal[i]))
        plane = [i for i in range(3) if i != axis]
        return [tuple(self.vertices[i][n] * .42 for n in plane) for i in indices]

    def polygon(self, points, material, uv=None):
        self.face([self.point(p) for p in points], material, uv)

    def solid(self, corners, material, caps=True):
        """Extrude a quadrilateral from bottom to top, in CCW order from above."""
        idx = [self.point(p) for p in corners]
        for face in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
            self.face([idx[i] for i in face], material)
        if caps:
            self.face([idx[i] for i in (3, 2, 1, 0)], material)
            self.face(idx[4:], material)

    def box(self, angle, x, radius, z, width, depth, height, material, caps=True):
        self.taper(angle, x, radius, z, width, depth, width, depth, height, material, caps)

    def taper(self, angle, x, radius, z, width, depth, top_width, top_depth, height,
              material, caps=True, shift=0):
        corners = [radial(angle, x+dx*w/2, radius+dr*d/2+offset, z+dz)
                   for w, d, offset, dz in ((width, depth, 0, 0), (top_width, top_depth, shift, height))
                   for dx, dr in ((-1, 1), (1, 1), (1, -1), (-1, -1))]
        self.solid(corners, material, caps)

    def ring(self, profile, sections, material, *, u_repeat=1, v_repeat=1, smooth=False,
             center=(0, 0), v_distances=None, planar=False):
        """Follow a section with exterior on the right-hand side of the profile."""
        total = sections
        rows = []
        for radius, z in profile:
            if radius == 0:
                rows.append([self.point((*center, z))] * total)
            else:
                rows.append([self.point((x+center[0], y+center[1], h))
                             for x, y, h in (polar(radius, tau*i/sections, z)
                                             for i in range(total))])
        def ring_face(indices, uv):
            self.face(indices, material, None if planar else uv, smooth)
        last = len(rows)-1
        v = v_distances or [v_repeat*i/last for i in range(last+1)]
        for j, (a, b) in enumerate(zip(rows, rows[1:])):
            for i in range(sections):
                k = (i+1) % total
                u0, u1 = u_repeat*i/sections, u_repeat*(i+1)/sections
                if a[i] == a[k] and b[i] == b[k]:
                    continue
                if a[i] == a[k]:
                    ring_face((a[i], b[k], b[i]), (((u0+u1)/2, v[j]), (u1, v[j+1]), (u0, v[j+1])))
                elif b[i] == b[k]:
                    ring_face((a[i], a[k], b[i]), ((u0, v[j]), (u1, v[j]), ((u0+u1)/2, v[j+1])))
                else:
                    ring_face((a[i], a[k], b[k], b[i]),
                              ((u0, v[j]), (u1, v[j]), (u1, v[j+1]), (u0, v[j+1])))

    def round_end(self, angle, tangent, radius, z, width, height, depth, material, segments):
        """A radial tile end, with an outward cap and a shallow moulded shoulder."""
        rows = []
        for r, scale in ((radius-depth, .92), (radius, 1), (radius+.024, .78)):
            rows.append([self.point(radial(angle, tangent+width/2*scale*cos(i*tau/segments), r,
                                           z+height/2*scale*sin(i*tau/segments)))
                         for i in range(segments)])
        for row, outer in zip(rows, rows[1:]):
            for i in range(segments):
                j = (i+1) % segments
                self.face((row[i], row[j], outer[j], outer[i]), material, smooth=True)
        self.face(rows[-1], material)

    def finish(self):
        if not self.faces:
            return
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata([tuple(n*SCALE for n in v) for v in self.vertices], [], self.faces)
        mesh.update()
        uv = mesh.uv_layers.new(name="UVMap")
        indices = {}
        for key in dict.fromkeys(style[0] for style in self.styles):
            indices[key] = len(indices)
            mesh.materials.append(self.materials[key])
        for poly, (key, loop_uv, smooth) in zip(mesh.polygons, self.styles):
            poly.material_index = indices[key]
            poly.use_smooth = smooth
            for index, coord in zip(poly.loop_indices, loop_uv):
                uv.data[index].uv = coord
        obj = bpy.data.objects.new(self.name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.parent = self.parent
        return obj
