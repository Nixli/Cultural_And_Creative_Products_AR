"""Re-import a GLB and render architectural inspection views without the source scene."""

import argparse
from math import cos, radians, sin
from pathlib import Path
import sys

import bpy
from mathutils import Vector


# Azimuth in plan, elevation, orthographic frame width and target in imported Blender local units.
VIEWS = {
    "01-front": (0, 13, 1.085, (0,0,.129)),
    "02-front-45": (45, 21, 1.11, (0,0,.135)),
    "03-right": (90, 15, 1.085, (0,0,.133)),
    "04-rear": (180, 18, 1.085, (0,0,.134)),
    "05-left": (270, 15, 1.085, (0,0,.133)),
    "06-overhead": (30, 73, 1.49, (0,0,.10)),
    "07-low-eaves": (19, -7, .432, (0,0,.227)),
    "08-finial": (26, 13, .12, (0,0,.349)),
    "09-roof-tiles": (35, 19, .408, (0,0,.247)),
    "10-dougong-and-paint": (30, -10, .132, (.056,-.112,.14)),
    "11-plaque": (0, -3, .085, (0,-.092,.257)),
    "12-doors-and-columns": (20, 4, .223, (.018,-.106,.093)),
    "13-platform-and-ramp": (12, 24, .51, (0,-.354,.045)),
    "14-front-135": (135, 21, 1.11, (0,0,.135)),
    "15-front-225": (225, 21, 1.11, (0,0,.135)),
    "16-front-315": (315, 21, 1.11, (0,0,.135)),
    "17-hall-reference": (0, 2, .50, (0,-.04,.212)),
    "18-ramp-relief": (12, 46, .121, (0,-.355,.048)),
}


def arguments():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model",type=Path)
    parser.add_argument("output",type=Path)
    parser.add_argument("--views",nargs="+",choices=VIEWS,default=tuple(VIEWS))
    parser.add_argument("--width",type=int,default=1440)
    parser.add_argument("--samples",type=int,default=40)
    parser.add_argument("--engine",choices=("BLENDER_EEVEE_NEXT", "CYCLES"),default="BLENDER_EEVEE_NEXT")
    parser.add_argument("--orbit-frames",type=int,default=0)
    return parser.parse_args(sys.argv[sys.argv.index("--")+1:])


def aim(obj,target):
    obj.rotation_euler = (Vector(target)-obj.location).to_track_quat("-Z","Y").to_euler()


def area(name,location,target,power,color,size):
    data = bpy.data.lights.new(name,"AREA")
    data.energy = power
    data.color = color
    data.shape = "DISK"
    data.size = size
    obj = bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    aim(obj,target)


def main():
    args = arguments()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(args.model.resolve()))
    scene = bpy.context.scene
    scene.render.engine = args.engine
    if args.engine == "CYCLES":
        scene.cycles.samples = args.samples
        scene.cycles.use_denoising = True
    else:
        scene.eevee.taa_render_samples = args.samples
    scene.render.resolution_x = args.width
    scene.render.resolution_y = int(args.width*.71)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = -.27
    world = bpy.data.worlds.new("Neutral studio")
    scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (.105,.139,.177,1)
    world.node_tree.nodes["Background"].inputs[1].default_value = .63
    target = (0,0,.15)
    area("Soft daylight",(-.46,-.66,.93),target,18,(1,.92,.82),.83)
    area("Cool fill",(.55,-.35,.43),target,8,(.77,.87,1),.83)
    area("North daylight",(.05,.66,.71),target,15,(.94,.94,1),.97)
    area("Low soft bounce",(-.10,-.41,.074),target,1.6,(.88,.92,1),.51)

    data = bpy.data.cameras.new("Inspection camera")
    cam = bpy.data.objects.new("Inspection camera",data)
    bpy.context.collection.objects.link(cam)
    scene.camera = cam
    data.type = "ORTHO"
    data.clip_start = .003
    data.clip_end = 12
    args.output.mkdir(parents=True,exist_ok=True)
    views = [(name,VIEWS[name]) for name in args.views]
    if args.orbit_frames:
        views = [(f"frame-{i:04d}",(360*i/args.orbit_frames,19,1.11,(0,0,.134)))
                 for i in range(args.orbit_frames)]
    for name,(azimuth,elevation,width,center) in views:
        azimuth,elevation = radians(azimuth),radians(elevation)
        ray = Vector((sin(azimuth)*cos(elevation),-cos(azimuth)*cos(elevation),sin(elevation)))
        cam.location = Vector(center)+ray*1.9
        data.ortho_scale = width
        aim(cam,center)
        scene.render.filepath = str((args.output/f"{name}.png").resolve())
        print(f"[Qiniandian] rendering {args.model.name}: {name}",flush=True)
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
