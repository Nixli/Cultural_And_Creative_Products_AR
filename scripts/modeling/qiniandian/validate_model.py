"""Inspect the actual GLB chunks and check both levels plus the protected assets."""

import argparse
from collections import Counter
import hashlib
import json
from math import isclose
from pathlib import Path
import struct

PROJECT = Path(__file__).resolve().parents[3]
PROTECTED = {
    "qiniandian-target.png": "b590f634957094f00f4e9cb592d7d4f531cb0a1b59a9ea2973c2b8a1efcab617",
    "qiniandian.mind": "af034c80cbeecd727c182b67af2286935c44af797be162a97c8d2c2a02649624",
    "qiniandian.glb": "fd11b9ed89e50010c7d21c1a276093004edc513b23e77797b7ad225c8b929834",
}
SEMANTIC = {
    "QiniandianRoot", "GoldenFinial", "RoofUpper", "RoofMiddle", "RoofLower",
    "RoofTilesUpper", "RoofTilesMiddle", "RoofTilesLower", "TileEndsUpper", "TileEndsMiddle",
    "TileEndsLower", "DougongUpper", "DougongMiddle", "DougongLower", "PaintedBeams",
    "MainPlaque", "MainColumns", "MainDoors", "WindowLattice", "MarblePlatform", "PlatformUpper",
    "PlatformMiddle", "PlatformLower", "Balustrades", "Stairs", "ImperialRamp", "Hotspots",
}


def require(condition,message):
    if not condition:
        raise ValueError(message)


def chunks(path):
    data = path.read_bytes()
    magic,version,size = struct.unpack_from("<4sII",data)
    require((magic,version,size) == (b"glTF",2,len(data)),f"Invalid GLB header: {path}")
    length,kind = struct.unpack_from("<I4s",data,12)
    require(kind == b"JSON",f"Missing JSON chunk: {path}")
    document = json.loads(data[20:20+length])
    offset = 20+length
    binary_length,kind = struct.unpack_from("<I4s",data,offset)
    require(kind == b"BIN\x00" and offset+8+binary_length == size,f"Invalid BIN chunk: {path}")
    return document,memoryview(data)[offset+8:]


def bounds(positions):
    return [[round(function(p[key][axis] for p in positions),8) for axis in range(3)]
            for key,function in (("min",min),("max",max))]


def measurements(path, anchors=None):
    doc,binary = chunks(path)
    materials, meshes = doc.get("materials",[]),doc["meshes"]
    nodes,accessors = doc["nodes"],doc["accessors"]
    views = doc["bufferViews"]
    require(len(doc["buffers"]) == 1 and not doc["buffers"][0].get("uri"),"Expected an embedded buffer")
    for view in views:
        require(view.get("buffer",0) == 0 and view.get("byteOffset",0)+view["byteLength"] <= len(binary),
                "Buffer view out of range")
    ordered = [primitive for mesh in meshes for primitive in mesh["primitives"]]
    positions = [accessors[p["attributes"]["POSITION"]] for p in ordered]
    require(all(p.get("mode",4) == 4 for p in ordered),"Expected triangles")
    require(all("NORMAL" in p["attributes"] for p in ordered),"Missing normal attribute")
    minimum,maximum = bounds(positions)
    images = []
    for item in doc.get("images",[]):
        v = views[item["bufferView"]]
        start = v.get("byteOffset",0)
        require(item.get("mimeType") == "image/png","Expected an embedded PNG")
        require(bytes(binary[start:start+8]) == b"\x89PNG\r\n\x1a\n","Invalid PNG image")
        width,height = struct.unpack_from(">II",binary,start+16)
        images.append({"name":item.get("name",""),"width":width,"height":height,"bytes":v["byteLength"]})
    textures = doc.get("textures",[])
    # Each texture object can consume a separate GPU allocation, even with a reused PNG source.
    texture_bytes = sum((images[t["source"]]["width"]*images[t["source"]]["height"]*4)
                        for t in textures)
    primitive_count = len(ordered)
    count = Counter(node.get("name") for node in nodes)
    by_name = {node.get("name"):node for node in nodes}
    require(all("matrix" not in n and n.get("scale",[1,1,1]) == [1,1,1]
                and n.get("rotation",[0,0,0,1]) == [0,0,0,1] for n in nodes),
            "Bounds calculation expects identity mesh transforms")
    require(all(not n.get("translation") or n["translation"] == [0,0,0]
                or n.get("name","").startswith("hotspot_") for n in nodes),"Unexpected geometry translation")
    if anchors is not None:
        require(not doc.get("extensionsRequired"),"A new decoder is required")
        require(all(count[name] == 1 for name in SEMANTIC),"Missing or duplicated semantic node")
        root_index = doc["scenes"][doc.get("scene",0)]["nodes"]
        require([nodes[i].get("name") for i in root_index] == ["QiniandianRoot"],"Unexpected scene root")
        require(abs(minimum[1]) < .0002 and .375 < maximum[1] < .385,"Unexpected Y height")
        require(all(abs(minimum[i]+maximum[i]) < .0002 for i in (0,2)),"Horizontal center drift")
        plaque = meshes[by_name["MainPlaque"]["mesh"]]
        p_min,_ = bounds([accessors[p["attributes"]["POSITION"]] for p in plaque["primitives"]])
        require(p_min[2] > .069,"Plaque should face +Z")
        named_hotspots = [nodes[i]["name"] for i in by_name["Hotspots"].get("children",[])]
        require(sorted(named_hotspots) == sorted(a["node"] for a in anchors),"Unexpected hotspot nodes")
        for a in anchors:
            node = by_name[a["node"]]
            require("mesh" not in node and node.get("extras",{}).get("component") == a["component"],
                    f"Expected a meshless anchor: {a['node']}")
            require(node.get("extras",{}).get("h5HotspotId") == a["h5HotspotId"],
                    f"Unexpected H5 hotspot mapping: {a['node']}")
            require(all(isclose(n,v,abs_tol=1e-6) for n,v in zip(node["translation"],a["localPosition"])),
                    f"Unexpected coordinate: {a['node']}")
    return {
        "model": path.name, "bytes":path.stat().st_size, "sha256":hashlib.sha256(path.read_bytes()).hexdigest(),
        "meshes":len(meshes),"nodes":len(nodes),"primitives":primitive_count,"materials":len(materials),
        "vertices":sum(a["count"] for a in positions),
        "triangles":sum((accessors[p["indices"]]["count"] if "indices" in p else a["count"])//3
                        for a,p in zip(positions,ordered)),
        "textureObjects":len(textures),"images":images,
        "estimatedRGBA8TextureMiB":round(texture_bytes*4/3/2**20,2),
        "bounds": {"min":minimum,"max":maximum},
        "dimensions":[round(b-a,8) for a,b in zip(minimum,maximum)],
        "requiredExtensions":doc.get("extensionsRequired",[]),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--models",type=Path,default=PROJECT/"public/qiniandian")
    parser.add_argument("--report",type=Path)
    args = parser.parse_args()
    protected = {name:hashlib.sha256((args.models/name).read_bytes()).hexdigest()
                 for name in PROTECTED}
    require(protected == PROTECTED,"The original model or recognition assets changed")
    hotspots = json.loads((args.models/"qiniandian-v2-hotspots.json").read_text(encoding="utf-8"))
    require(len(hotspots["hotspots"]) == 8,"Expected eight landmarks")
    report = {
        "protectedSHA256":protected,
        "legacy":measurements(args.models/"qiniandian.glb"),
        "ar":measurements(args.models/"qiniandian-v2.glb",hotspots["hotspots"]),
        "hd":measurements(args.models/"qiniandian-v2-hd.glb",hotspots["hotspots"]),
    }
    output = json.dumps(report,ensure_ascii=False,indent=2)+"\n"
    if args.report:
        args.report.parent.mkdir(parents=True,exist_ok=True)
        args.report.write_text(output,encoding="utf-8")
    for key in ("legacy","ar","hd"):
        item = report[key]
        print(f"{item['model']}: {item['triangles']} triangles, {item['vertices']} vertices, "
              f"{item['bytes']} bytes, {len(item['images'])} images")
    print("Both LODs, hotspot mappings and all protected SHA-256 digests verified.")


if __name__ == "__main__":
    main()
