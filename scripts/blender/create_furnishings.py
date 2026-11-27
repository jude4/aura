"""Build the original AURA living room furnishings as self-contained GLBs.

Run from the repository root with Blender 4.3:
    blender -b -t 2 --factory-startup --python scripts/blender/create_furnishings.py

Blender Z is up and the furniture front is -Y. The exporter maps these to
Three.js Y up and +Z front. All dimensions are authored in meters.
"""

from math import cos, pi, radians, sin
from pathlib import Path
from random import Random

import bpy
import numpy as np
from mathutils import Vector

OUTPUT = Path(__file__).resolve().parents[2] / "public" / "assets" / "models"


def linear(channel):
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


def srgb(hex_color):
    return tuple(int(hex_color[i:i + 2], 16) / 255 for i in (0, 2, 4))


def textured_surface(material, hex_color, grain):
    height, width = grain.shape
    image = bpy.data.images.new(material.name, width=width, height=height)
    pixels = np.ones((height, width, 4), dtype=np.float32)
    pixels[:, :, :3] = np.clip(grain[:, :, None] * np.array(srgb(hex_color)), 0, 1)
    image.pixels.foreach_set(pixels.ravel())
    image.update()
    image.pack()
    texture = material.node_tree.nodes.new("ShaderNodeTexImage")
    texture.image = image
    surface = material.node_tree.nodes.get("Principled BSDF")
    material.node_tree.links.new(texture.outputs["Color"], surface.inputs["Base Color"])
    return material


def textile(name, hex_color, weave, roughness):
    x, y = np.meshgrid(np.arange(128), np.arange(128))
    rng = np.random.default_rng(97)
    warp = np.cos(x * (pi / 4)) * np.sin(y * (pi / 8))
    weft = np.cos(y * (pi / 4)) * np.sin(x * (pi / 8))
    grain = 1 + weave * (0.56 * warp + 0.32 * weft + 0.22 * rng.normal(size=x.shape))
    return textured_surface(matte(name, hex_color, roughness), hex_color, grain)


def travertine():
    color = "c6b195"
    x, y = np.meshgrid(np.arange(256) / 256, np.arange(256) / 256)
    rng = np.random.default_rng(12)
    band = 2 * pi * y + .42 * np.sin(2 * pi * x) + .095 * np.sin(6 * pi * x)
    grain = 1 + .073 * np.sin(3 * band) + .053 * np.cos(10 * band)
    grain += .030 * rng.normal(size=x.shape)
    grain -= .13 * (rng.uniform(size=x.shape) < .022)
    return textured_surface(matte("Brushed travertine slab", color, .56), color, grain)

def matte(name, color, roughness=0.75, metalness=0):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    surface = material.node_tree.nodes.get("Principled BSDF")
    surface.inputs["Base Color"].default_value = (*(linear(channel) for channel in srgb(color)), 1)
    surface.inputs["Roughness"].default_value = roughness
    surface.inputs["Metallic"].default_value = metalness
    return material


def mesh(name, points, faces, material, uv_scale=1):
    data = bpy.data.meshes.new(name)
    data.from_pydata(points, [], faces)
    data.update()
    uv = data.uv_layers.new(name="UVMap")
    for polygon in data.polygons:
        polygon.use_smooth = True
        normal = polygon.normal
        for loop_id in polygon.loop_indices:
            x, y, z = data.vertices[data.loops[loop_id].vertex_index].co
            if abs(normal.z) >= max(abs(normal.x), abs(normal.y)):
                coords = (x, y)
            elif abs(normal.x) > abs(normal.y):
                coords = (y, z)
            else:
                coords = (x, z)
            uv.data[loop_id].uv = tuple(value * uv_scale for value in coords)
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    return obj


def rounded_outline(width, depth, radius, segments=8):
    points = []
    for corner, (cx, cy) in enumerate((
        (width / 2 - radius, -depth / 2 + radius),
        (width / 2 - radius, depth / 2 - radius),
        (-width / 2 + radius, depth / 2 - radius),
        (-width / 2 + radius, -depth / 2 + radius),
    )):
        for i in range(segments + 1):
            angle = ((corner - 1) + i / segments) * pi / 2
            points.append((cx + radius * cos(angle), cy + radius * sin(angle)))
    return points


def cushion(name, loc, size, radius, material, rotation=(0, 0, 0), uv_scale=7):
    """Convex upholstery shell with eased sides and a gently crowned face."""
    width, depth, thickness = size
    outline = rounded_outline(width, depth, radius)
    profile = ((-.51, .48), (-.49, .78), (-.43, .94), (-.32, .988),
               (-.12, 1), (.18, .995), (.34, .958), (.44, .86),
               (.50, .67), (.527, .39), (.54, .18))
    points = [(x * scale, y * scale, z * thickness) for z, scale in profile for x, y in outline]
    count = len(outline)
    faces = [tuple(reversed(range(count)))]
    for ring in range(len(profile) - 1):
        for i in range(count):
            next_i = (i + 1) % count
            faces.append((ring * count + i, ring * count + next_i,
                          (ring + 1) * count + next_i, (ring + 1) * count + i))
    last = (len(profile) - 1) * count
    points.append((0, 0, thickness * .545))
    faces.extend((last + i, last + (i + 1) % count, len(points) - 1) for i in range(count))
    obj = mesh(name, points, faces, material, uv_scale)
    obj.location = loc
    obj.rotation_euler = rotation
    return obj


def bevelled(name, loc, size, radius, material, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(material)
    bevel = obj.modifiers.new("Soft edges", "BEVEL")
    bevel.width = radius
    bevel.segments = 4
    bevel.harden_normals = True
    obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    return obj


def tube(name, points, radii, material, sides=8):
    """Create a tapered circular section along a sampled 3D path."""
    vertices, faces = [], []
    samples = [Vector(point) for point in points]
    for i, center in enumerate(samples):
        direction = samples[min(i + 1, len(samples) - 1)] - samples[max(i - 1, 0)]
        direction.normalize()
        anchor = Vector((0, 0, 1)) if abs(direction.z) < .94 else Vector((1, 0, 0))
        right = direction.cross(anchor).normalized()
        up = direction.cross(right).normalized()
        for side in range(sides):
            angle = side * 2 * pi / sides
            vertices.append(tuple(center + radii[i] * (right * cos(angle) + up * sin(angle))))
    faces.append(tuple(reversed(range(sides))))
    for i in range(len(samples) - 1):
        for side in range(sides):
            next_side = (side + 1) % sides
            faces.append((i * sides + side, i * sides + next_side,
                          (i + 1) * sides + next_side, (i + 1) * sides + side))
    faces.append(tuple(range((len(samples) - 1) * sides, len(samples) * sides)))
    return mesh(name, vertices, faces, material)


def lathe(name, location, profile, material, sides=48):
    vertices = [(radius * cos(i * 2 * pi / sides), radius * sin(i * 2 * pi / sides), height)
                for radius, height in profile for i in range(sides)]
    faces = [tuple(reversed(range(sides)))]
    for ring in range(len(profile) - 1):
        for i in range(sides):
            next_i = (i + 1) % sides
            faces.append((ring * sides + i, ring * sides + next_i,
                          (ring + 1) * sides + next_i, (ring + 1) * sides + i))
    obj = mesh(name, vertices, faces, material)
    obj.location = location
    return obj


def sectional():
    linen = textile("Warm oatmeal linen", "dcd1be", .21, .92)
    dark_linen = textile("Shadowed oatmeal linen", "c4b7a1", .19, .92)
    umber = textile("Umber woven accent", "88553d", .22, .93)
    olive = textile("Moss woven accent", "696c50", .26, .92)
    walnut = matte("Smoked walnut platform", "473328")

    for idx, x in enumerate((-1.54, -.51, .52, 1.55)):
        chaise = idx == 0
        y = -.32 if chaise else .0
        depth = 1.69 if chaise else 1.05
        bevelled(f"Recessed base {idx + 1}", (x, y, .067), (.93, depth - .08, .12), .025, walnut)
        cushion(f"Upholstered frame {idx + 1}", (x, y, .227),
                (1.018, depth, .32), .17, dark_linen)
        cushion(f"Loose seat cushion {idx + 1}", (x, y - .045, .416),
                (1.016, depth - .08, .216), .19, linen)
        bevelled(f"Back support {idx + 1}", (x, .433, .60),
                 (1.004, .22, .62), .08, dark_linen, (radians(-9), 0, 0))
        cushion(f"Loose back cushion {idx + 1}", (x, .327, .71),
                (1.01, .48, .225), .14, linen, (radians(78), 0, 0))

    for x, y, depth in ((-2.006, .036, .98), (2.015, -.018, .98)):
        cushion("Padded arm bolster", (x, y, .473), (.22, depth, .45), .1, linen)
    cushion("Umber throw pillow", (1.54, .09, .717), (.44, .45, .19), .15, umber,
            (radians(105), radians(-15), radians(-6)))
    cushion("Moss throw pillow", (-1.56, .075, .688), (.45, .405, .18), .15, olive,
            (radians(112), radians(15), radians(7)))
    cushion("Small flax throw pillow", (-1.11, .033, .616), (.32, .29, .12), .11, linen,
            (radians(127), radians(-13), 0))


def lounge_chair():
    wood = matte("Open-grain stained walnut", "503526", .48)
    leather = textile("Terra saddle leather", "98634c", .13, .73)
    leather_edge = matte("Burnished saddle edge", "783f32", .7)

    for side in (-1, 1):
        sx = side * .338
        tube("Front tapered leg", [(sx * 1.10, -.35, .032), (sx, -.298, .372)], [.026, .035], wood, 14)
        tube("Sloped back leg and upright", [(sx * 1.11, .416, .032), (sx, .306, .315),
                                              (sx * .98, .367, .595), (sx * .94, .403, .824)],
             [.027, .040, .036, .026], wood, 14)
        tube("Seat side rail", [(sx, -.305, .338), (sx, .302, .319)], [.036, .041], wood, 14)
        tube("Front armrest support", [(sx, -.236, .34), (sx * 1.01, -.188, .563)],
             [.027, .029], wood, 14)
        cushion("Rounded walnut armrest", (sx, .051, .568), (.091, .62, .051), .045, wood)
    for y in (-.284, .265):
        tube("Transverse under-seat rails", [(-.34, y, .32), (.34, y, .32)], [.032, .032], wood)
    cushion("Saddle seat edge", (0, -.007, .367), (.66, .663, .094), .15, leather_edge,
            (radians(-5), 0, 0))
    cushion("Saddle seat", (0, -.015, .4), (.662, .666, .105), .157, leather,
            (radians(-5), 0, 0))
    cushion("Padded saddle back", (0, .265, .652), (.65, .447, .103), .16, leather,
            (radians(76), 0, 0))


def coffee_table():
    stone = travertine()
    dark = matte("Walnut trestle", "5d3c29", .56)
    ceramic = matte("Unglazed moss ceramic", "53523b", .61)
    cream = matte("Book paper", "d7ccad", .9)
    covers = [matte("Book jacket, clay", "714b3d"), matte("Book jacket, ivory", "ded0ae")]

    for x in (-.56, .56):
        bevelled("Splayed walnut pedestal", (x, 0, .164), (.15, .79, .325), .031, dark,
                 (0, radians(7 if x < 0 else -7), 0))
    bevelled("Inset table stretcher", (0, -.018, .205), (1.15, .28, .12), .024, dark)
    cushion("Rounded travertine tabletop", (0, 0, .346), (1.82, .96, .122), .23, stone, uv_scale=1.4)

    for i, scale in enumerate((1.0, .82)):
        z = .428 + i * .037
        location = (-.452, .084 + i * .019)
        bevelled("Paper block", (*location, z), (.325 * scale, .231 * scale, .025), .004, cream)
        for height in (z - .015, z + .015):
            bevelled("Hardcover", (*location, height), (.342 * scale, .247 * scale, .007),
                     .003, covers[i])
    lathe("Low glazed bowl", (-.02, -.229, .412), [
        (.05, 0), (.07, .008), (.105, .028), (.127, .051), (.133, .065),
        (.121, .063), (.108, .042), (.081, .029), (.045, .022), (.001, .022),
    ], ceramic)
    lathe("Hand-thrown bud vase", (.459, .105, .412), [
        (.089, 0), (.123, .013), (.145, .059), (.141, .124), (.112, .181),
        (.074, .213), (.043, .227), (.040, .261), (.042, .276), (.033, .276),
        (.031, .259), (.033, .23), (.062, .195), (.091, .162),
    ], ceramic)
    stem = matte("Dried stems", "66523d", .82)
    for i, (x, y, z) in enumerate(((.56, .196, .981), (.326, .195, .86), (.481, -.038, .908))):
        tube("Dried decorative stem", [(.459, .105, .646), (.459 + (x - .459) * .33, y, .781),
                                                   (x, y, z)], [.008, .005, .002], stem, 7)
        tube(f"Stem {i + 1} offshoot", [(.459 + (x - .459) * .33, y, .781),
                                       (x + .08, y + .021, z - .035)], [.0038, .0016], stem, 7)


def leaf(name, start, angle, length, width, lift, material):
    forward = Vector((cos(angle), sin(angle), 0))
    side = Vector((-sin(angle), cos(angle), 0))
    base = Vector(start)
    steps, segments = 9, 6
    points, faces = [], []
    for i in range(steps + 1):
        t = i / steps
        spread = (sin(pi * t) ** .84) * width
        center = base + forward * (t * length) + Vector((0, 0, lift * t + .13 * sin(pi * t)))
        for j in range(segments + 1):
            s = 2 * (j / segments) - 1
            point = center + side * (spread * s)
            point.z -= spread * .3 * s ** 2
            point.z += s * spread * .27 * sin(t * pi)
            points.append(tuple(point))
    for i in range(steps):
        for j in range(segments):
            p = i * (segments + 1) + j
            faces.append((p, p + segments + 1, p + segments + 2, p + 1))
    return mesh(name, points, faces, material)


def plant():
    pot = matte("Charcoal stoneware", "48463b", .7)
    soil = matte("Potting soil", "30291e", .97)
    bark = matte("Ficus bark", "685446", .84)
    leaves = [matte(f"Ficus foliage {idx + 1}", color, .53)
              for idx, color in enumerate(("395238", "495e3b", "5d6b40", "334739"))]

    lathe("Tapered stoneware planter", (0, 0, 0), [
        (.21, .008), (.246, .022), (.264, .087), (.291, .382), (.294, .417),
        (.286, .438), (.266, .438), (.258, .418), (.233, .351)], pot, 56)
    lathe("Soil fill", (0, 0, 0), [
        (.239, .337), (.257, .393), (.001, .403)], soil)
    tube("Curved main stem", [(0, 0, .37), (.021, .01, .62), (-.045, .033, .95),
                             (.007, .028, 1.35), (.072, .027, 1.86), (.137, .051, 2.18)],
         [.034, .032, .026, .021, .014, .005], bark, 12)
    rng = Random(106)
    for branch in range(11):
        angle = branch * 2.39996
        height = .88 + branch * .113
        reach = .32 + rng.uniform(.0, .18)
        start = (.05 * height, .025, height)
        midpoint = (cos(angle) * reach * .48, sin(angle) * reach * .48, height + .165)
        end = (cos(angle) * reach, sin(angle) * reach, height + .251)
        tube("Leaf-bearing branch", [start, midpoint, end], [.012, .008, .0025], bark)
        for i, (point, offset) in enumerate(((midpoint, -.9), (midpoint, 1.02),
                                            (end, -.43), (end, .6), (end, .04))):
            leaf("Modeled ficus leaf", point, angle + offset, rng.uniform(.16, .29),
                  rng.uniform(.042, .087), rng.uniform(-.09, .075), leaves[(branch + i) % len(leaves)])

    # Batch foliage and branches by surface to limit the plant's draw calls.
    for material in [bark, *leaves]:
        objects = [obj for obj in bpy.context.scene.objects if obj.data.materials[0] == material]
        bpy.ops.object.select_all(action="DESELECT")
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        bpy.ops.object.join()
        objects[0].name = material.name


def rug():
    weave = textile("Undyed camel wool", "c2ac8e", .27, .99)
    border = textile("Wool binding", "a99175", .21, .97)
    cushion("Bound rug sides", (0, 0, .022), (6.21, 4.58, .041), .12, border, uv_scale=13)
    cushion("Woven rug field", (0, 0, .033), (6.15, 4.52, .028), .11, weave, uv_scale=14)


def export(name, build):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build()
    bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT / f"alpine-{name}.glb"),
        export_format="GLB",
        export_cameras=False,
        export_lights=False,
        export_yup=True,
        export_apply=True,
    )


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, build in (("sectional", sectional), ("lounge-chair", lounge_chair),
                        ("coffee-table", coffee_table), ("plant", plant), ("rug", rug)):
        export(name, build)
