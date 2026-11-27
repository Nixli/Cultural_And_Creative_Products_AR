"""Build both glTF levels and the editable HD master in Blender's background mode."""

import argparse
import json
from pathlib import Path
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True

from config import HOTSPOTS, SCALE, gltf_point
from geometry import empty
from materials import build_materials
from platform_builder import build_platform
from roof import build_roofs
from timber import build_timber


def arguments():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=HERE.parents[2]/"public/qiniandian")
    parser.add_argument("--source-dir", type=Path,
                        default=HERE.parents[2]/"modeling-assets/qiniandian")
    parser.add_argument("--levels", nargs="+", choices=("ar", "hd"), default=("ar", "hd"))
    return parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])


def add_hotspots(root):
    group = empty("Hotspots",root)
    records = []
    for key, component, h5_id, xyz, azimuth, elevation, zoom in HOTSPOTS:
        node = "hotspot_"+key
        obj = empty(node,group,xyz)
        obj.empty_display_type = "SPHERE"
        obj.empty_display_size = .003
        obj["component"] = component
        if h5_id:
            obj["h5HotspotId"] = h5_id
        records.append({
            "node": node, "component": component, "h5HotspotId": h5_id,
            "localPosition": gltf_point(xyz),
            "view": {"azimuthDegrees": azimuth, "elevationDegrees": elevation, "zoom": zoom},
        })
    return {
        "schemaVersion": 1, "root": root.name, "upAxis": "+Y", "frontAxis": "+Z",
        "modelUnitsPerReferenceMeter": SCALE,
        "viewConvention": "Azimuth 0 faces the south facade from +Z. Positive angles orbit toward +X.",
        "hotspots": records,
    }


def clean_objects():
    for obj in tuple(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for mesh in tuple(bpy.data.meshes):
        if mesh.users == 0:
            bpy.data.meshes.remove(mesh)


def build(level, materials, output, source):
    print(f"[Qiniandian] building {level}", flush=True)
    clean_objects()
    hd = level == "hd"
    root = empty("QiniandianRoot")
    root["frontAxisGLTF"] = "+Z"
    root["referenceMetersPerModelUnit"] = 1/SCALE
    root["detail"] = level
    build_roofs(root,materials,hd)
    build_timber(root,materials,hd)
    build_platform(root,materials,hd)
    hotspots = add_hotspots(root)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1/SCALE
    bpy.context.view_layer.objects.active = root
    if hd:
        for screen in bpy.data.screens:
            for area in screen.areas:
                if area.type == "VIEW_3D":
                    area.spaces.active.clip_end = 100
                    area.spaces.active.region_3d.view_distance = 1.75
                    area.spaces.active.region_3d.view_location = (0,0,.18)
                    area.spaces.active.region_3d.view_rotation = Vector((.50,-1,.43)).to_track_quat("Z","Y")
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str(source/"qiniandian-v2.blend"),compress=True)
    name = "qiniandian-v2-hd.glb" if hd else "qiniandian-v2.glb"
    bpy.ops.export_scene.gltf(filepath=str(output/name),export_format="GLB",export_yup=True,
                              export_extras=True,export_normals=True,export_tangents=False,
                              export_image_format="AUTO",export_animations=False)
    print(f"[Qiniandian] wrote {output/name}", flush=True)
    return hotspots


def main():
    args = arguments()
    output, source = args.output_dir.resolve(), args.source_dir.resolve()
    for folder in (output,source):
        folder.mkdir(parents=True,exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    materials = build_materials(source/"textures")
    for level in args.levels:
        hotspots = build(level,materials,output,source)
    (output/"qiniandian-v2-hotspots.json").write_text(
        json.dumps(hotspots,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")


if __name__ == "__main__":
    main()
