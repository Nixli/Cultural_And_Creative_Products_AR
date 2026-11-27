"""Generate original, lighting-independent texture maps and pack them into the model."""

from math import pi, tau
from pathlib import Path
import re
import struct
import zlib

import bpy
import numpy as np


def rgb(hex_color):
    return np.array([int(hex_color[i:i+2], 16) for i in (0, 2, 4)], dtype=np.float32)


def linear(hex_color):
    color = rgb(hex_color) / 255
    return tuple(np.where(color <= .04045, color / 12.92, ((color+.055)/1.055)**2.4)) + (1,)


class Texture:
    def __init__(self, width, height):
        self.width, self.height = width, height
        self.x, self.y = np.meshgrid((np.arange(width, dtype=np.float32)+.5)/width,
                                     (np.arange(height, dtype=np.float32)+.5)/height)

    def ground(self, color, variation=0):
        return np.broadcast_to(np.asarray(variation)[..., None] + rgb(color),
                               (self.height, self.width, 3)).copy()

    def ellipse(self, cx, cy, rx, ry):
        return np.sqrt(((self.x-cx)/rx)**2 + ((self.y-cy)/ry)**2)

    def line(self, points, width):
        """Distance to a polyline in texture-pixel space, with antialiased edges."""
        result = np.zeros_like(self.x)
        for (x0, y0), (x1, y1) in zip(points, points[1:]):
            ax, ay, bx, by = x0*self.width, y0*self.height, x1*self.width, y1*self.height
            margin = width + 2
            i0, i1 = max(0, int(min(ax, bx)-margin)), min(self.width, int(max(ax, bx)+margin)+1)
            j0, j1 = max(0, int(min(ay, by)-margin)), min(self.height, int(max(ay, by)+margin)+1)
            if i0 >= i1 or j0 >= j1:
                continue
            x = np.arange(i0, i1, dtype=np.float32)[None, :]+.5-ax
            y = np.arange(j0, j1, dtype=np.float32)[:, None]+.5-ay
            dx, dy = bx-ax, by-ay
            t = np.clip((x*dx+y*dy)/max(dx*dx+dy*dy, .001), 0, 1)
            distance = np.hypot(x-t*dx, y-t*dy)
            region = result[j0:j1, i0:i1]
            np.maximum(region, np.clip(width/2+.75-distance, 0, 1), out=region)
        return result

    def normal(self, surface, strength):
        dx = (np.roll(surface, -1, axis=1) - np.roll(surface, 1, axis=1))*strength
        dy = (np.roll(surface, -1, axis=0) - np.roll(surface, 1, axis=0))*strength
        magnitude = np.sqrt(dx*dx+dy*dy+1)
        return np.stack((-dx, dy, np.ones_like(dx)), axis=-1)/magnitude[..., None]*127.5+127.5


def paint(canvas, mask, color):
    mask = np.clip(mask, 0, 1)[..., None]
    canvas *= 1-mask
    canvas += mask*rgb(color)


def png(path, values):
    """Write compact RGB PNG with a horizontal filter for noise and gradients."""
    data = values.clip(0, 255).astype(np.uint8)
    height, width, _ = data.shape
    diff = data.copy()
    diff[:, 1:] = data[:, 1:]-data[:, :-1]

    def chunk(tag, value):
        return struct.pack(">I", len(value))+tag+value+struct.pack(">I", zlib.crc32(tag+value))

    payload = b"".join(b"\x01"+row.tobytes() for row in diff)
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0))
                     + chunk(b"IDAT", zlib.compress(payload, 7)) + chunk(b"IEND", b""))


def scroll(cx, cy, rx, ry, handed=1):
    return [(cx + handed*rx*np.cos(t)*(1-i/26), cy+ry*np.sin(t)*(1-i/26))
            for i, t in enumerate(np.linspace(-.32*pi, 1.57*tau, 23))]


def tile_maps(write):
    tex = Texture(512, 512)
    x, y = tex.x, tex.y
    joint = np.exp(-(np.minimum(y, 1-y)/.023)**2)
    glaze = np.sin(tau*(x*3+y*2)) + .45*np.sin(tau*(x*11-y*5))
    fine = .24*np.sin(47*tau*x)*np.sin(37*tau*y)
    height = .10*glaze + .015*fine - .63*joint
    write("glaze_color", tex.ground("18428d", 3*glaze+1.4*fine-15*joint))
    write("glaze_pan", tex.ground("17366d", 2.4*glaze+fine-13*joint))
    write("glaze_normal", tex.normal(height, 2.2))
    roughness = np.clip(109+28*joint+10*glaze, 89, 157)
    write("glaze_surface", np.stack((255-.06*255*joint, roughness, 255+0*x), axis=-1))


def painted_beam(write):
    tex = Texture(1024, 512)
    x, y = tex.x, tex.y
    grain = np.sin(tau*68*x + .65*np.sin(tau*6*y))*np.sin(tau*12*y)
    canvas = tex.ground("173257", grain*2.5)
    vertical = abs(x-.5)
    middle = abs(y-.5)
    # Repeating border, cobalt panel, turquoise layered cartouche and framed end pieces.
    paint(canvas, (middle < .396), "286065")
    paint(canvas, (middle < .34) & (vertical < .449), "192c54")
    paint(canvas, (middle < .278) & (vertical < .389), "245b70")
    frame = (abs(middle-.397) < .008) | (abs(middle-.443) < .008) | (abs(vertical-.45) < .006) & (middle < .4)
    paint(canvas, frame, "cba363")
    paint(canvas, (abs(middle-.362) < .004) | ((abs(vertical-.391) < .004) & (middle < .28)), "6bb9a7")
    shield = (abs(x-.5)/.292)**4 + (abs(y-.5)/.253)**4
    paint(canvas, shield < 1, "2b837a")
    paint(canvas, shield < .89, "cdb075")
    paint(canvas, shield < .79, "204966")
    # Mirrored cloud scrolls and a nested lotus medallion.
    gold = np.zeros_like(x)
    green = np.zeros_like(x)
    for side in (-1, 1):
        for cx, cy, rx, ry in ((.145,.50,.066,.111),(.225,.382,.047,.083),(.225,.62,.047,.083),
                               (.374,.50,.062,.096),(.32,.44,.034,.067),(.32,.56,.034,.067)):
            shap = scroll(.5+side*(cx-.5), cy, rx, ry, side)
            np.maximum(gold, tex.line(shap, 5), out=gold)
        for k in range(4):
            cx = .5+side*(.13+.043*k)
            points = [(cx+side*.045*t, .56+.075*np.sin(pi*t)) for t in np.linspace(0, 1, 12)]
            np.maximum(green, tex.line(points, 6), out=green)
    for k in range(8):
        angle = k*tau/8
        points = [(.5+.069*np.sin(pi*t)*np.cos(angle+.37*np.sin(tau*t)),
                   .50+.135*np.sin(pi*t)*np.sin(angle+.37*np.sin(tau*t)))
                  for t in np.linspace(0, 1, 17)]
        np.maximum(gold, tex.line(points, 4), out=gold)
    paint(canvas, green, "55a790")
    paint(canvas, gold, "d2aa65")
    paint(canvas, tex.ellipse(.5, .5, .018, .033) < 1, "cb9a56")
    for offset in (.084, .916):
        chevron = abs(np.mod(x*20, 1)-.5)
        paint(canvas, abs(y-offset-.084*chevron)<.0048, "c4a773")
    write("painted_beam", canvas)
    write("painted_normal", tex.normal(.035*grain+.18*gold+.12*frame, 1.25))


def stone_maps(write):
    tex = Texture(1024, 512)
    x, y = tex.x, tex.y
    veins = np.exp(-(np.sin(tau*(2*x+y)+.58*np.sin(tau*(x-2*y)))*4.3)**2)
    flecks = np.sin(tau*(67*x+33*y))*np.sin(tau*(82*x-53*y))
    broad = np.sin(tau*(2*x-3*y))+.48*np.sin(tau*(7*x+y))
    write("marble_color", tex.ground("cdc6b8", 3.5*broad+1.6*flecks-5.5*veins))
    write("marble_normal", tex.normal(.03*broad+.032*flecks-.044*veins, .68))
    tex = Texture(512, 512)
    x,y = tex.x,tex.y
    horizontal = np.minimum(y,1-y)
    alternating = np.where(y<.5,x,np.mod(x+.5,1))
    mortar = np.exp(-(np.minimum(horizontal,abs(y-.5))/.009)**2)
    mortar += np.exp(-(np.minimum(alternating,1-alternating)/.009)**2)
    fleck = 2*np.sin(tau*(37*x+59*y))*np.sin(tau*(47*x-31*y))
    slabs = np.sin(tau*(2*x-y))+np.sin(tau*(3*y+x))
    write("terrace_paving",tex.ground("8a8a7d",5*slabs+fleck-20*np.clip(mortar,0,1)))
    tex = Texture(512,256)
    x,y = tex.x,tex.y
    courses = y*3
    stagger = np.mod(3*x+(np.floor(courses)%2)/2,1)
    mortar = (np.minimum(stagger,1-stagger)<.015) | (abs(np.mod(courses,1)-.5)>.476)
    dye = 5*np.sin(tau*(3*x-2*y))+3*np.sin(tau*(7*x+y))
    bricks = tex.ground("23364d",dye)
    paint(bricks,mortar,"525a5e")
    write("blue_plinth_bricks",bricks)


def lattice_maps(write):
    tex = Texture(512, 512)
    x, y = tex.x, tex.y
    grain = np.sin(tau*31*x + .8*np.sin(7*tau*y))
    canvas = tex.ground("341e1d", 2*grain)
    a = np.mod(6*(x+y), 1)
    b = np.mod(6*(x-y), 1)
    d = np.minimum(abs(a-.5), abs(b-.5))
    mask = np.clip((.115-d)*42, 0, 1)
    paint(canvas, mask, "955140")
    paint(canvas, np.clip((.040-d)*38, 0, 1), "b47a52")
    paint(canvas, (abs(a-.5)<.064) & (abs(b-.5)<.064), "ce9258")
    write("window_lattice", canvas)
    write("lattice_normal", tex.normal(mask*.5+grain*.018, 1.75))
    wood = tex.ground("943e31", 3.5*grain+1.4*np.sin(tau*(53*x+3*y))+3*np.sin(tau*4*x))
    write("red_wood", wood)


def svg_strokes(path):
    tokens = re.findall(r"[A-Za-z]|[-+]?(?:\d+\.?\d*|\.\d+)", path)
    position = (0., 0.)
    command = None
    runs = []
    while tokens:
        if tokens[0].isalpha():
            command = tokens.pop(0)
        kind = command.lower()
        length = {"q": 4, "h": 1, "v": 1}.get(kind, 2)
        values = [float(n) for n in tokens[:length]]
        del tokens[:length]
        relative = command.islower()
        if kind in ("h", "v"):
            axis = 0 if kind == "h" else 1
            next_point = list(position)
            next_point[axis] = values[0] + (position[axis] if relative else 0)
            position = tuple(next_point)
            runs[-1].append(position)
            continue
        points = [(values[i] + (position[0] if relative else 0),
                   values[i+1] + (position[1] if relative else 0))
                  for i in range(0, length, 2)]
        if command.lower() == "m":
            runs.append([points[0]])
            command = "l" if relative else "L"
        elif command.lower() == "l":
            runs[-1].append(points[0])
        elif command.lower() == "q":
            control, end = points
            runs[-1].extend(tuple((1-t)**2*a+2*(1-t)*t*b+t*t*c
                                  for a,b,c in zip(position, control, end))
                            for t in np.linspace(0, 1, 11)[1:])
        else:
            raise ValueError(f"Unexpected plaque outline command: {command}")
        position = points[-1]
    return runs


def plaque_maps(write):
    tex = Texture(512, 1024)
    x, y = tex.x, tex.y
    grain = 1.5*np.sin(tau*(31*x+3*y))*np.sin(19*tau*y)
    canvas = tex.ground("163c8f", grain)
    border = np.minimum(np.minimum(x, 1-x), np.minimum(y, 1-y)*1.9)
    paint(canvas, border < .048, "8a5729")
    paint(canvas, (border > .032) & (border < .060), "dbb774")
    paint(canvas, (border > .072) & (border < .078), "ad864f")
    area = (Path(__file__).resolve().parents[3]/"src/HallArt.vue").read_text(encoding="utf-8")
    outline = area.split('data-part="qnd-plaque-lettering"', 1)[1].split('</g>', 1)[0]
    glyphs = re.findall(r'<path d="([^"]+)"', outline)
    if len(glyphs) != 3:
        raise ValueError("Expected three original HallArt plaque glyphs")
    letters = np.zeros_like(x)
    for index, glyph in enumerate(glyphs):
        for run in svg_strokes(glyph):
            shape = [(.5+(u-11.4)*.023, .246+index*.237+(v-11)*.009) for u,v in run]
            np.maximum(letters, tex.line(shape, 11), out=letters)
    paint(canvas, letters, "ebbd61")
    write("plaque_lettering", canvas)
    write("plaque_normal", tex.normal(.42*letters+.08*(border < .061), 1.35))


def ramp_map(write, kind):
    tex = Texture(512, 512)
    x, y = tex.x, tex.y
    relief = np.zeros_like(x)
    border = np.minimum(np.minimum(x, 1-x), np.minimum(y, 1-y))
    for a in (.035, .065, .09):
        np.maximum(relief, .45*np.exp(-((border-a)/.006)**2), out=relief)
    for flip in (-1, 1):
        def raise_stroke(points,width,height):
            mirrored = [(.5+flip*(u-.5),v) for u,v in points]
            np.maximum(relief,tex.line(mirrored,width)*height,out=relief)

        if kind == "dragon":
            body = [(.661+.12*np.sin(t*tau+.26),.29+.48*t) for t in np.linspace(0,1,32)]
            raise_stroke(body,18,.90)
            head = [(.68,.31),(.67,.27),(.64,.242),(.565,.223),(.55,.246),(.59,.265),(.66,.27)]
            raise_stroke(head,9,.89)
            raise_stroke([(.631,.244),(.648,.195),(.698,.167),(.704,.132)],7,.71)
            raise_stroke([(.66,.257),(.685,.208),(.72,.194)],6,.71)
            for i in (7,14,21,27):
                a,b = body[i]
                raise_stroke([(a,b),(a+.065,b-.016),(a+.116,b+.030),(a+.085,b+.043)],8,.75)
                raise_stroke([(a+.113,b+.030),(a+.115,b+.057),(a+.097,b+.071)],5,.61)
            for a,b in body[2::2]:
                raise_stroke([(a-.014,b+.008),(a,b+.021),(a+.014,b+.008)],3,.54)
        if kind == "phoenix":
            raise_stroke([(.61,.264),(.634,.23),(.67,.223),(.708,.254),(.708,.322),
                          (.646,.395),(.663,.49),(.695,.547)],13,.9)
            raise_stroke([(.653,.222),(.657,.189),(.695,.161),(.731,.171)],6,.69)
            for j in range(6):
                start = .35+j*.022
                wing = [(.671+.146*np.sin(pi*.46*t),start-.159*t+(j*.053*t))
                        for t in np.linspace(0,1,20)]
                raise_stroke(wing,7,.77)
            for j in range(5):
                plume = [(.685+(.074+.009*j)*np.sin(t*1.5*pi),.475+t*(.268+.017*j))
                         for t in np.linspace(0,1,21)]
                raise_stroke(plume,7,.74)
        for cy in (.18,.34,.51,.68,.83):
            cloud = scroll(.5+flip*.32, cy, .077, .07, flip)
            np.maximum(relief, tex.line(cloud, 7)*.6, out=relief)
        if kind == "cloud":
            for cy in (.28,.48,.68):
                cloud = scroll(.5+flip*.106, cy, .087, .095, flip)
                np.maximum(relief, tex.line(cloud, 9)*.67, out=relief)
    write(f"ramp_{kind}_color", tex.ground("c4bcae", relief*(-19)+2*np.sin(tau*(8*x+3*y))))
    write(f"ramp_{kind}_normal", tex.normal(relief, 2.6))


def gold_map(write):
    tex = Texture(256, 256)
    x,y = tex.x,tex.y
    faint_hammering = (np.sin(tau*(31*x+29*y))*np.sin(tau*(19*x-23*y))
                       +.4*np.sin(tau*(67*x-52*y)))
    write("gilt_normal",tex.normal(faint_hammering*.017,1.08))


def build_materials(output):
    output.mkdir(parents=True, exist_ok=True)
    images = {}

    def write(name, values):
        path = output / (name+".png")
        png(path, values)
        image = bpy.data.images.load(str(path))
        image.name = name
        image.colorspace_settings.name = "Non-Color" if name.endswith(("_normal", "_surface")) else "sRGB"
        image.pack()
        images[name] = image

    for draw in (tile_maps, painted_beam, stone_maps, lattice_maps, plaque_maps, gold_map):
        draw(write)
    for kind in ("cloud", "phoenix", "dragon"):
        ramp_map(write, kind)

    def material(name, color, roughness, metallic=0, base=None, normal=None, surface=None, strength=1):
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        mat.diffuse_color = linear(color)
        mat.use_backface_culling = True
        nodes = mat.node_tree.nodes
        link = mat.node_tree.links.new
        shader = nodes.get("Principled BSDF")
        shader.inputs["Base Color"].default_value = mat.diffuse_color
        shader.inputs["Roughness"].default_value = roughness
        shader.inputs["Metallic"].default_value = metallic

        def texture(key, loc):
            node = nodes.new("ShaderNodeTexImage")
            node.image = images[key]
            node.label = key
            node.location = loc
            return node.outputs["Color"]

        if base:
            link(texture(base, (-730, 350)), shader.inputs["Base Color"])
        if normal:
            node = nodes.new("ShaderNodeNormalMap")
            node.inputs["Strength"].default_value = strength
            link(texture(normal, (-730, -160)), node.inputs["Color"])
            link(node.outputs["Normal"], shader.inputs["Normal"])
        if surface:
            separate = nodes.new("ShaderNodeSeparateColor")
            separate.location = (-490, 15)
            link(texture(surface, (-730, 15)), separate.inputs["Color"])
            link(separate.outputs["Green"], shader.inputs["Roughness"])
        return mat

    m = {
        "tile": material("Cobalt glazed tube tiles", "ffffff", .31, .11, base="glaze_color",
                         normal="glaze_normal", surface="glaze_surface", strength=.68),
        "pan": material("Blue glazed pan tiles", "ffffff", .38, .08, base="glaze_pan",
                        normal="glaze_normal", surface="glaze_surface", strength=.58),
        "eave": material("Blue glazed end tiles", "194589", .34, .10),
        "gold": material("Gilded finial", "dea551", .35, .64, normal="gilt_normal",strength=.35),
        "trim": material("Gilt decoration", "c49a56", .44, .34),
        "wood": material("Vermilion lacquered wood", "ffffff", .44, base="red_wood"),
        "wood_dark": material("Dark red lacquered wood", "71332c", .53),
        "door_recess": material("Deep timber at the south entrance", "2f1918", .88),
        "brick": material("Blue-grey masonry below the lattice", "ffffff", .73, base="blue_plinth_bricks"),
        "soffit": material("Eave timber in deep blue green", "233d41", .72),
        "bracket": material("Malachite dougong", "3a827d", .57),
        "teal": material("Azurite blue rafter ends", "265473", .57),
        "painted": material("Painted doucai architrave", "ffffff", .61, base="painted_beam", normal="painted_normal"),
        "plaque": material("Ultramarine plaque, raised lettering", "ffffff", .38, .09,
                            base="plaque_lettering", normal="plaque_normal"),
        "lattice": material("Carved red lattice with dark backing", "ffffff", .5,
                            base="window_lattice", normal="lattice_normal"),
        "marble": material("Fine white marble", "ffffff", .77, base="marble_color", normal="marble_normal"),
        "stone_edge": material("White marble edge and trim", "cec5b5", .8),
        "stone_dark": material("Recessed pale stone and joints", "a8a097", .88),
        "paving": material("Grey terrace paving", "ffffff", .88, base="terrace_paving"),
    }
    for kind in ("cloud", "phoenix", "dragon"):
        m[kind] = material(f"Marble ramp: {kind} relief", "ffffff", .82,
                           base=f"ramp_{kind}_color", normal=f"ramp_{kind}_normal")
    return m
