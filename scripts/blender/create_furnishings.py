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


def image_texture(material, name, rgb_pixels, color_space="sRGB"):
    height, width, _ = rgb_pixels.shape
    image = bpy.data.images.new(name, width=width, height=height)
    image.colorspace_settings.name = color_space
    pixels = np.ones((height, width, 4), dtype=np.float32)
    pixels[:, :, :3] = np.clip(rgb_pixels, 0, 1)
    image.pixels.foreach_set(pixels.ravel())
    image.update()
    image.pack()
    texture = material.node_tree.nodes.new("ShaderNodeTexImage")
    texture.image = image
    return texture


def textured_surface(material, hex_color, grain):
    texture = image_texture(material, material.name, grain[:, :, None] * np.array(srgb(hex_color)))
    surface = material.node_tree.nodes.get("Principled BSDF")
    material.node_tree.links.new(texture.outputs["Color"], surface.inputs["Base Color"])
    return material


def surface_roughness(material, field):
    image = image_texture(material, f"{material.name} roughness",
                          np.repeat(field[:, :, None], 3, axis=2), "Non-Color")
    surface = material.node_tree.nodes.get("Principled BSDF")
    material.node_tree.links.new(image.outputs["Color"], surface.inputs["Roughness"])


def surface_normals(material, height, strength):
    dy = np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)
    dx = np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)
    vectors = np.stack((-dx * strength, -dy * strength, np.ones_like(height)), axis=-1)
    normals = vectors / np.linalg.norm(vectors, axis=-1, keepdims=True)
    texture = image_texture(material, f"{material.name} normals", normals * .5 + .5, "Non-Color")
    normal = material.node_tree.nodes.new("ShaderNodeNormalMap")
    surface = material.node_tree.nodes.get("Principled BSDF")
    material.node_tree.links.new(texture.outputs["Color"], normal.inputs["Color"])
    material.node_tree.links.new(normal.outputs["Normal"], surface.inputs["Normal"])


def coat(material, weight, roughness):
    surface = material.node_tree.nodes.get("Principled BSDF")
    surface.inputs["Coat Weight"].default_value = weight
    surface.inputs["Coat Roughness"].default_value = roughness
    return material


def textile(name, hex_color, weave, roughness, ribbed=False):
    x, y = np.meshgrid(np.arange(128), np.arange(128))
    rng = np.random.default_rng(97)
    warp = np.cos(x * (pi / 4) + .18 * np.sin(y * pi / 32)) * np.sin(y * (pi / 8))
    weft = np.cos(y * (pi / 4) + .16 * np.sin(x * pi / 32)) * np.sin(x * (pi / 8))
    height = .56 * warp + .32 * weft
    if ribbed:
        height += .56 * np.cos(y * pi / 8)
    heather = np.cos((x * 3 + y * 2) * pi / 64) * np.sin((x - y) * pi / 32)
    grain = 1 + weave * (height + .29 * heather + .22 * rng.normal(size=x.shape))
    material = textured_surface(matte(name, hex_color, roughness), hex_color, grain)

    surface_normals(material, height, weave)
    surface = material.node_tree.nodes.get("Principled BSDF")
    surface.inputs["Sheen Weight"].default_value = .35
    surface.inputs["Sheen Roughness"].default_value = .76
    surface.inputs["Sheen Tint"].default_value = (*(.055 + .30 * linear(c) for c in srgb(hex_color)), 1)
    return material


def leather_surface():
    size = 128
    rng = np.random.default_rng(43)
    frequency_x, frequency_y = np.meshgrid(np.fft.fftfreq(size), np.fft.fftfreq(size))
    radius_squared = frequency_x ** 2 + frequency_y ** 2
    noise = np.fft.fft2(rng.normal(size=(size, size)))
    pores = np.fft.ifft2(noise * np.exp(-65 * radius_squared)).real
    patina = np.fft.ifft2(noise * np.exp(-420 * radius_squared)).real
    pores /= pores.std()
    patina /= patina.std()
    height = np.tanh(pores)
    color = "77513a"
    material = textured_surface(matte("Cognac saddle leather", color, .57), color,
                                1 + .024 * height + .054 * np.tanh(patina))
    surface_normals(material, height, .13)
    surface_roughness(material, .57 + .085 * height + .038 * np.tanh(patina))
    return coat(material, .24, .44)


def walnut_surface(name, color):
    x, y = np.meshgrid(np.arange(128) / 128, np.arange(128) / 128)
    bands = 2 * pi * x + .17 * np.sin(2 * pi * y) + .05 * np.sin(6 * pi * y + 2 * pi * x)
    grain = .05 * np.sin(6 * bands) + .031 * np.sin(15 * bands) + .021 * np.cos(36 * bands)
    material = textured_surface(matte(name, color, .52), color, 1 + grain)
    return coat(material, .19, .45)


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


def cushion(name, loc, size, radius, material, rotation=(0, 0, 0), uv_scale=7, seam=None):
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
    if seam is not None:
        pipe = welt(f"{name} welt", outline, thickness * .18, seam)
        pipe.location = loc
        pipe.rotation_euler = rotation
    return obj


def welt(name, outline, height, material):
    """Sew a narrow rounded cord around the sides of the cushion."""
    vertices, faces = [], []
    count = len(outline)
    sides = 6
    radius = .004
    for i, (x, y) in enumerate(outline):
        x *= .995
        y *= .995
        before = Vector(outline[i - 1])
        after = Vector(outline[(i + 1) % count])
        tangent = (after - before).normalized()
        for j in range(sides):
            angle = j * 2 * pi / sides
            away = radius * cos(angle)
            vertices.append((x + tangent.y * away, y - tangent.x * away, height + radius * sin(angle)))
    for i in range(count):
        next_i = (i + 1) % count
        for j in range(sides):
            next_j = (j + 1) % sides
            faces.append((i * sides + j, next_i * sides + j,
                          next_i * sides + next_j, i * sides + next_j))
    return mesh(name, vertices, faces, material, 12)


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


def tube(name, points, radii, material, sides=8, long_grain=False):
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
    obj = mesh(name, vertices, faces, material)
    if long_grain:
        distances = [0]
        for current, previous in zip(samples[1:], samples):
            distances.append(distances[-1] + (current - previous).length)
        uv = obj.data.uv_layers.active.data
        for polygon in obj.data.polygons[1:-1]:
            side_positions = [obj.data.loops[index].vertex_index % sides for index in polygon.loop_indices]
            seam = max(side_positions) - min(side_positions) > 1
            for loop_index, side in zip(polygon.loop_indices, side_positions):
                ring = obj.data.loops[loop_index].vertex_index // sides
                uv[loop_index].uv = (1 if seam and side == 0 else side / sides, distances[ring] / .5)
    return obj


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


def draped_throw():
    wool = textile("Moss lambswool throw", "66664e", .32, .96, ribbed=True)
    fringe = matte("Lambswool fringe", "7a795c", .9)
    # Follow the chaise crown, round its front edge, then fall in loose folds.
    drape = (
        (-.28, .545), (-.43, .543), (-.57, .542), (-.71, .540), (-.84, .540),
        (-.97, .536), (-1.068, .522), (-1.14, .500), (-1.184, .455),
        (-1.204, .394), (-1.202, .332), (-1.208, .270), (-1.208, .228),
    )
    points, faces = [], []
    width_segments = 24
    stride = width_segments + 1
    for row, (y, height) in enumerate(drape):
        for column in range(stride):
            u = column / width_segments
            sag = row / (len(drape) - 1)
            fold = sin(u * pi * 6 + sag * 1.26) * (.010 + sag ** 3 * .020)
            x = -1.71 + (u - .5) * (.52 + .045 * sag)
            points.append((x + .025 * sin(sag * 3), y + fold * sag * .44, height + fold))
    for row in range(len(drape) - 1):
        for col in range(width_segments):
            index = row * stride + col
            faces.append((index, index + stride, index + stride + 1, index + 1))
    mesh("Folded wool throw", points, faces, wool, 8)
    for x, y, z in points[-stride::2]:
        tube("Throw fringe", [(x, y, z), (x - .004, y, z - .016),
                             (x + .004, y - .002, z - .027)], [.0018, .0012, .0006], fringe, 5)
    join_by_material(fringe)


def sectional():
    linen = textile("Warm flax upholstery", "cab89e", .12, .92)
    base_linen = textile("Tailored flax upholstery", "b8a68c", .12, .94)
    linen_welt = matte("Tonal corded seams", "a7967f", .86)
    truffle = textile("Truffle woven accent", "634d43", .29, .94)
    clay = textile("Burnt sienna woven accent", "89523d", .26, .91)
    cream = textile("Undyed loop-pile lumbar cushion", "d5c7ae", .35, .96, ribbed=True)
    oak = matte("Shadowed blackened-oak pedestal", "332c25", .65)

    seats = ((-1.435, 1.34, -.32, 1.73), (-.13, 1.25, .01, 1.075), (1.295, 1.58, 0, 1.10))
    for section, (x, width, y, depth) in enumerate(seats, 1):
        bevelled(f"Recessed toe kick {section}", (x, y, .034), (width - .17, depth - .14, .064), .023, oak)
        cushion(f"Soft upholstered plinth {section}", (x, y, .204),
                (width - .008, depth, .309), .17, base_linen, uv_scale=11, seam=linen_welt)
        cushion(f"Loose seat cushion {section}", (x, y - .027, .402),
                (width - .021, depth - .075, .216), .19, linen, uv_scale=11, seam=linen_welt)
        cushion(f"Upholstered back frame {section}", (x, .432, .567),
                (width - .015, .60, .245), .15, base_linen, (radians(81), 0, 0))
        cushion(f"Overstuffed back cushion {section}", (x, .298, .704),
                (width - .037, .55, .265), .17, linen,
                (radians(77 + section), radians((section - 2) * 1.4), 0), uv_scale=11, seam=linen_welt)

    for x in (-2.018, 2.029):
        cushion("Soft upholstered arm", (x, .057, .417), (.308, .92, .366), .135,
                linen, uv_scale=11, seam=linen_welt)
    cushion("Truffle corner pillow", (1.73, .118, .648), (.53, .491, .176), .155, truffle,
            (radians(78), radians(-20), radians(-8)), seam=linen_welt)
    cushion("Burnt sienna accent pillow", (-1.89, .103, .65), (.46, .42, .16), .125, clay,
            (radians(83), radians(20), radians(6)), seam=linen_welt)
    cushion("Loop-pile lumbar pillow", (1.405, .013, .568), (.57, .27, .15), .097, cream,
            (radians(79), radians(-9), radians(10)), seam=linen_welt)
    draped_throw()


def lounge_chair():
    wood = walnut_surface("Dark stained walnut", "472f22")
    leather = leather_surface()
    leather_edge = matte("Burnished saddle edge", "5e3928", .73)

    for side in (-1, 1):
        sx = side * .338
        tube("Front tapered leg", [(sx * 1.10, -.35, .032), (sx, -.298, .372)],
             [.026, .035], wood, 14, long_grain=True)
        tube("Sloped back leg and upright", [(sx * 1.11, .416, .032), (sx, .306, .315),
                                              (sx * .98, .367, .595), (sx * .94, .403, .824)],
             [.027, .040, .036, .026], wood, 14, long_grain=True)
        tube("Seat side rail", [(sx, -.305, .338), (sx, .302, .319)], [.036, .041], wood, 14, long_grain=True)
        tube("Front armrest support", [(sx, -.236, .34), (sx * 1.01, -.188, .563)],
             [.027, .029], wood, 14, long_grain=True)
        cushion("Rounded walnut armrest", (sx, .051, .568), (.091, .62, .051), .045, wood)
    for y in (-.284, .265):
        tube("Transverse under-seat rails", [(-.34, y, .32), (.34, y, .32)], [.032, .032], wood,
             long_grain=True)
    cushion("Saddle seat edge", (0, -.007, .367), (.66, .663, .094), .15, leather_edge,
            (radians(-5), 0, 0))
    cushion("Saddle seat", (0, -.015, .4), (.662, .666, .105), .157, leather,
            (radians(-5), 0, 0), seam=leather_edge)
    cushion("Padded saddle back", (0, .265, .652), (.65, .447, .103), .16, leather,
            (radians(76), 0, 0), seam=leather_edge)


def coffee_table():
    # The web scene binds the local scanned marble maps to this material.
    stone = matte("Honed marble slab", "d7cbbc", .46)
    dark = walnut_surface("Walnut trestle", "5e4837")
    ceramic = coat(matte("Satin moss ceramic", "53523b", .55), .23, .45)
    cream = matte("Book paper", "d7ccad", .9)
    covers = [matte("Book jacket, clay", "714b3d"), matte("Book jacket, ivory", "ded0ae")]

    for x in (-.56, .56):
        bevelled("Splayed walnut pedestal", (x, 0, .164), (.15, .79, .325), .031, dark,
                 (0, radians(7 if x < 0 else -7), 0))
    bevelled("Inset table stretcher", (0, -.018, .205), (1.15, .28, .12), .024, dark)
    tabletop = cushion("Rounded marble tabletop", (0, 0, .346), (1.82, .96, .122), .23, stone)
    uv = tabletop.data.uv_layers.active.data
    for index, loop in enumerate(tabletop.data.loops):
        x, y, z = tabletop.data.vertices[loop.vertex_index].co
        # Project at an angle so the veins continue from the face across the eased edge.
        uv[index].uv = (.5 + .52 * x + .14 * z, .5 + .52 * y + .48 * z)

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


def leaf(name, start, angle, length, width, lift, bank, material):
    forward = Vector((cos(angle), sin(angle), 0))
    side = Vector((-sin(angle), cos(angle), 0))
    base = Vector(start)
    steps, segments = 9, 6
    points, faces = [], []
    for i in range(steps + 1):
        t = i / steps
        spread = (sin(pi * t) ** .84) * width
        center = base + forward * (t * length) + Vector((0, 0, lift * t + .071 * sin(pi * t)))
        for j in range(segments + 1):
            s = 2 * (j / segments) - 1
            point = center + side * (spread * s)
            point.z -= spread * .3 * s ** 2
            point.z += s * spread * bank * sin(t * pi)
            points.append(tuple(point))
    for i in range(steps):
        for j in range(segments):
            p = i * (segments + 1) + j
            faces.append((p, p + segments + 1, p + segments + 2, p + 1))
    obj = mesh(name, points, faces, material)
    uv = obj.data.uv_layers.active.data
    for index, loop in enumerate(obj.data.loops):
        row, column = divmod(loop.vertex_index, segments + 1)
        uv[index].uv = (column / segments, row / steps)
    return obj


def ficus_leaf_surface(name, color):
    u, v = np.meshgrid(np.linspace(-1, 1, 128), np.linspace(0, 1, 128))
    distance = np.abs(u)
    midrib = np.exp(-((u / .023) ** 2)) * (1 - .75 * v)
    rib_phase = 2 * pi * (8 * v - 2.3 * distance - .41 * distance ** 2)
    veins = np.maximum(0, np.cos(rib_phase)) ** 13 * (1 - distance ** 1.5)
    grain = 1 + .11 * midrib + .042 * veins + .095 * v - .069 * distance ** 2
    material = textured_surface(matte(name, color, .46), color, grain)
    surface_normals(material, .25 * midrib + .11 * veins, .29)
    return coat(material, .28, .36)


def plant():
    pot = matte("Graphite stoneware", "4c4a41", .66)
    soil = matte("Potting soil", "30291e", .97)
    bark = matte("Ficus bark", "685446", .84)
    leaves = [ficus_leaf_surface(f"Ficus foliage {idx + 1}", color)
              for idx, color in enumerate(("435438", "4b5c3d", "566646", "374a36"))]

    lathe("Tapered stoneware planter", (0, 0, 0), [
        (.225, .001), (.241, .018), (.261, .059), (.291, .382), (.294, .417),
        (.286, .438), (.266, .438), (.258, .418), (.233, .351)], pot, 56)
    lathe("Soil fill", (0, 0, 0), [
        (.239, .337), (.257, .393), (.001, .403)], soil)
    tube("Curved main stem", [(0, 0, .37), (.021, .01, .62), (-.045, .033, .95),
                             (.007, .028, 1.35), (.072, .027, 1.86), (.137, .051, 2.18)],
         [.034, .032, .026, .021, .014, .005], bark, 12)
    rng = Random(106)
    for branch in range(16):
        angle = branch * 2.39996 + rng.uniform(-.2, .2)
        height = .85 + branch * .076
        reach = .26 + .19 * sin(branch * pi / 15) + rng.uniform(0, .11)
        start = (.05 * height, .025, height)
        midpoint = (cos(angle) * reach * .48, sin(angle) * reach * .48, height + .165)
        end = (cos(angle) * reach, sin(angle) * reach, height + .251)
        tube("Leaf-bearing branch", [start, midpoint, end], [.012, .008, .0025], bark)
        near_end = tuple((a + b) / 2 for a, b in zip(midpoint, end))
        leaf_sites = ((midpoint, -1.03), (midpoint, 1.06), (near_end, -.7),
                      (near_end, .82), (end, -.36), (end, .48))
        for i, (point, offset) in enumerate(leaf_sites):
            leaf("Modeled ficus leaf", point, angle + offset, rng.uniform(.19, .345),
                 rng.uniform(.050, .098), rng.uniform(-.115, .145),
                 rng.uniform(-1.5, 1.5), leaves[(branch + i) % len(leaves)])

    # Batch foliage and branches by surface to limit the plant's draw calls.
    for material in [bark, *leaves]:
        join_by_material(material)


def join_by_material(material):
    objects = [obj for obj in bpy.context.scene.objects if obj.data.materials[0] == material]
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    objects[0].name = material.name


def rug():
    weave = textile("Natural hand-woven oatmeal wool", "c9b699", .28, .99, ribbed=True)
    border = textile("Contrasting woven selvedge", "ac9273", .22, .97, ribbed=True)
    cushion("Contrast selvedge", (0, 0, .013), (6.28, 5.03, .024), .16, border, uv_scale=7)
    cushion("Woven rug field", (0, 0, .019), (6.17, 4.92, .019), .12, weave, uv_scale=7)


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
