"""Generate the display model and a scan reference from the supplied magnet photo."""
import json
import math
from pathlib import Path
import struct

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "qiniandian"
OUT.mkdir(parents=True, exist_ok=True)
SOURCE = ROOT.parent / "original_identify_image" / "祈年殿" / "祈年殿.jpg"

with Image.open(SOURCE) as source:
    upright = ImageOps.exif_transpose(source).convert("RGB")
    # Keep the whole magnet, including the leaves, and trim the surrounding black cloth.
    crop = upright.crop((340, 430, 2810, 2880))
    crop.thumbnail((1050, 1050), Image.Resampling.LANCZOS)
    crop.save(OUT / "qiniandian-target.png", dpi=(220, 220), optimize=True)

PALETTE = {
    "marble": "#ddd4ba", "stone shade": "#b6b5ae", "blue glaze": "#244e98",
    "tile ridges": "#3867aa", "eave shadow": "#11294d", "painted frieze": "#346f82",
    "gold": "#c79543", "vermilion": "#ad4938", "wood": "#613c37", "lattice": "#253c43",
}
meshes = {mat: {"position": [], "normal": [], "index": []} for mat in PALETTE}
TAU = math.tau


def quad(mat, a, b, c, d):
    u, v = [b[i] - a[i] for i in range(3)], [c[i] - a[i] for i in range(3)]
    norm = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])
    length = math.hypot(*norm)
    if length == 0:
        return
    mesh = meshes[mat]
    first = len(mesh["position"])
    mesh["position"].extend((a, b, c, d))
    mesh["normal"].extend([tuple(value / length for value in norm)] * 4)
    mesh["index"].extend(first + i for i in (0, 1, 2, 0, 2, 3))


def point(radius, height, angle):
    return radius * math.cos(angle), height, radius * math.sin(angle)


def rings(mat, profile, sections=72):
    for upper, lower in zip(profile, profile[1:]):
        for step in range(sections):
            a, b = step * TAU / sections, (step + 1) * TAU / sections
            quad(mat, point(*upper, a), point(*upper, b), point(*lower, b), point(*lower, a))


def box(mat, x, y, z, width, height, depth, yaw=0):
    def vertex(i, j, k):
        u, v = i * width / 2, k * depth / 2
        return x + u * math.cos(yaw) + v * math.sin(yaw), y + j * height / 2, z - u * math.sin(yaw) + v * math.cos(yaw)

    corners = [vertex(*corner) for corner in (
        (-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1),
        (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1),
    )]
    for face in ((3, 7, 6, 2), (0, 1, 5, 4), (4, 5, 6, 7),
                 (1, 0, 3, 2), (0, 4, 7, 3), (5, 1, 2, 6)):
        quad(mat, *(corners[index] for index in face))


def rail(rad, y, count):
    for i in range(count):
        angle = TAU * i / count
        if abs((angle - math.pi / 2 + math.pi) % TAU - math.pi) < .20:
            continue
        x, _, z = point(rad, y, angle)
        yaw = math.pi / 2 - angle
        box("marble", x, y + .014, z, .009, .030, .009, yaw)
        box("marble", x, y + .021, z, rad * TAU / count * .88, .007, .006, yaw)


for rad, y, n in ((.488, .055, 48), (.419, .101, 44), (.349, .148, 40)):
    rings("marble", [(rad * .70, y), (rad, y), (rad, y - .038), (rad - .005, y - .045)])
    rings("stone shade", [(rad + .001, y - .009), (rad + .001, y - .014)])
    rail(rad - .018, y, n)
    for i in range(6):
        depth = rad + .050 - i * .016
        level = y - .043 + i * .008
        box("marble", 0, level, depth, .146, .016, .030)
    for side in (-1, 1):
        box("marble", .077 * side, y - .025, rad + .016, .012, .053, .087)


def drum(radius, top, bottom, count):
    rings("wood", [(radius, top), (radius, bottom)])
    for i in range(count):
        angle = TAU * i / count
        x, _, z = point(radius + .003, 0, angle)
        yaw = math.pi / 2 - angle
        box("vermilion", x, (top + bottom) / 2, z, .012, top - bottom, .013, yaw)
        x, _, z = point(radius + .002, 0, angle + math.pi / count)
        box("lattice", x, (top + bottom) / 2, z, .021, (top - bottom) * .72, .006, yaw - math.pi / count)
    rings("painted frieze", [(radius + .010, top + .002), (radius + .010, top - .014)])
    rings("gold", [(radius + .011, top - .010), (radius + .011, top - .0115)])


def roof(profile):
    rings("blue glaze", profile)
    for i in range(96):
        angle = TAU * i / 96
        for (ra, ya), (rb, yb) in zip(profile, profile[1:]):
            a, b = angle - .004, angle + .004
            quad("tile ridges", point(ra, ya + .0012, a), point(ra, ya + .0012, b),
                 point(rb, yb + .0012, b), point(rb, yb + .0012, a))
    rad, y = profile[-1]
    rings("eave shadow", [(rad, y), (rad, y - .004), (rad - .015, y - .008)])
    rings("gold", [(rad + .0004, y - .002), (rad + .0004, y - .003)])


rings("marble", [(.292, .172), (.322, .172), (.322, .145)])
drum(.264, .314, .173, 32)
roof([(.206, .385), (.220, .356), (.254, .332), (.298, .321), (.320, .322)])
drum(.205, .435, .379, 32)
roof([(.155, .506), (.166, .484), (.193, .459), (.224, .447), (.255, .447)])
drum(.155, .552, .501, 30)
roof([(.024, .700), (.038, .665), (.064, .625), (.106, .586), (.150, .565), (.195, .560), (.213, .562)])
rings("gold", [(.002, .769), (.012, .750), (.023, .742), (.029, .729),
               (.028, .717), (.021, .704), (.026, .702), (.026, .697)], 40)
box("painted frieze", 0, .516, .164, .041, .062, .007)
for i in range(3):
    box("gold", 0, .499 + i * .015, .169, .017, .003, .002)


data = bytearray()
views, accessors, primitives, materials = [], [], [], []


def accessor(values, component, shape, fmt, target, bounds=False):
    data.extend(b"\0" * (-len(data) % 4))
    offset = len(data)
    for value in values:
        data.extend(struct.pack("<" + fmt, *(value if isinstance(value, tuple) else (value,))))
    views.append({"buffer": 0, "byteOffset": offset, "byteLength": len(data) - offset, "target": target})
    entry = {"bufferView": len(views) - 1, "componentType": component, "count": len(values), "type": shape}
    if bounds:
        entry["min"] = [min(p[i] for p in values) for i in range(3)]
        entry["max"] = [max(p[i] for p in values) for i in range(3)]
    accessors.append(entry)
    return len(accessors) - 1


def linear_rgb(hex_color):
    channels = [int(hex_color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92 for v in channels] + [1]


for name, mesh in meshes.items():
    if not mesh["index"]:
        continue
    materials.append({"name": name, "doubleSided": True, "pbrMetallicRoughness": {
        "baseColorFactor": linear_rgb(PALETTE[name]), "metallicFactor": .10 if name == "gold" else .03,
        "roughnessFactor": .67 if name == "blue glaze" else .81,
    }})
    primitives.append({"material": len(materials) - 1, "attributes": {
        "POSITION": accessor(mesh["position"], 5126, "VEC3", "fff", 34962, True),
        "NORMAL": accessor(mesh["normal"], 5126, "VEC3", "fff", 34962),
    }, "indices": accessor(mesh["index"], 5123, "SCALAR", "H", 34963)})

data.extend(b"\0" * (-len(data) % 4))
gltf = {
    "asset": {"version": "2.0", "generator": "Shanhe Qiniandian Mesh Builder", "extras": {"kind": "外观展示模型"}},
    "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"name": "祈年殿", "mesh": 0}],
    "meshes": [{"primitives": primitives}], "materials": materials, "bufferViews": views,
    "accessors": accessors, "buffers": [{"byteLength": len(data)}],
}
payload = json.dumps(gltf, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
payload += b" " * (-len(payload) % 4)
with (OUT / "qiniandian.glb").open("wb") as file:
    file.write(struct.pack("<4sIIII", b"glTF", 2, 28 + len(payload) + len(data), len(payload), 0x4E4F534A))
    file.write(payload)
    file.write(struct.pack("<II", len(data), 0x004E4942))
    file.write(data)
print("Build complete:", sum(len(m["index"]) for m in meshes.values()) // 3, "triangles")
