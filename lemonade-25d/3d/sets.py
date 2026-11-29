"""The lemonade story's 3D world (2.5D style, user 2026-11-29): a quiet street in front of the boy's house, the stand on the pavement,
a picket fence, the front yard, the house; and a wooden table for the top-down shots. No characters (they are drawn in 2D on top).
Layout (metres): the road y < -3.2, the pavement y -3.2..1.3, the fence y 1.45 (gate gap x 1.9..3.1), the yard, the house front at y 7.
The stand on the pavement at x -1.0 (its front faces -y, the street side), its counter top z 1.0."""
import bpy, math, random
from nc import box, cyl, sphere, mat, emissive, light, world, hexc, tube

R = random.Random(23)

def street(kind='day'):
    # —— ground: road, kerb, pavement slabs, grass ——
    box('road', (0, -9, -.06), (80, 12, .1), mat('asph', '#2a3044', rough=.85))
    for k in range(14): box(f'dash{k}', (-36 + k * 6, -8.2, -.005), (2.2, .14, .01), mat('dashm', '#d8dce8', rough=.6))
    box('kerb', (0, -3.25, .06), (80, .22, .16), mat('kerbm', '#9aa3bd', rough=.7))
    box('pave', (0, -.95, .02), (80, 4.4, .08), mat('pavem', '#aab3cc', rough=.8))
    for k in range(40): box(f'seam{k}', (-39 + k * 2, -.95, .065), (.025, 4.4, .005), mat('seamm', '#8e97b2', rough=.9))
    box('seamx', (0, -1.0, .065), (80, .025, .005), mat('seamm', '#8e97b2'))
    box('grass', (0, 10, -.02), (80, 17.4, .06), mat('grassm', '#3f8a6a', rough=.95))
    box('path', (2.5, 4.2, .01), (1.1, 5.5, .04), mat('pathm', '#c9cfe0', rough=.8))
    # —— the white picket fence with a gate gap at x 1.9..3.1 ——
    white = mat('fence', '#eef1f8', rough=.6)
    for side, (a, b) in (('L', (-14, 1.9)), ('R', (3.1, 14))):
        box(f'rail{side}1', ((a + b) / 2, 1.45, .45), (b - a, .05, .08), white); box(f'rail{side}2', ((a + b) / 2, 1.45, .85), (b - a, .05, .08), white)
        n = int((b - a) / .22)
        for k in range(n):
            x = a + .11 + k * (b - a) / n
            box(f'pick{side}{k}', (x, 1.42, .55), (.1, .04, 1.1), white, bevel=.01)
            box(f'tip{side}{k}', (x, 1.42, 1.12), (.07, .04, .07), white, rot=(0, math.radians(45), 0))
    for x in (1.85, 3.15): box(f'gpost{x}', (x, 1.45, .65), (.12, .12, 1.3), white, bevel=.02)
    # —— the house: light blue-grey walls, navy roof, white window frames with dark-blue shutters, a navy door, a porch lamp ——
    wall = mat('housewall', '#8fa3cf' if kind != 'evening' else '#6b7fae', rough=.8)
    box('house', (0, 9.5, 3.4), (12.5, 5, 6.8), wall)
    roof = mat('roofm', '#1c2a5e', rough=.7)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=9.3, depth=3.2, location=(0, 9.5, 8.4), rotation=(0, 0, math.radians(45)))
    r = bpy.context.object; r.name = 'roof'; r.scale = (1.0, .42, 1); r.data.materials.append(roof)
    box('chimney', (3.6, 9.5, 9.0), (.8, .8, 2.2), mat('chimm', '#6f6a88', rough=.8))
    box('eave', (0, 6.95, 6.85), (13.2, .5, .18), mat('eavem', '#eef1f8', rough=.6))
    winlit = kind == 'evening'
    glass = emissive('winlit', '#ffcf86', 4.) if winlit else mat('winglass', '#2b3e72', rough=.15, metal=.2)
    frame = mat('winframe', '#f2f4fa', rough=.6); shut = mat('shutter', '#1d2b62', rough=.6)
    for (x, z) in ((-3.8, 1.9), (-1.0, 1.9), (-3.8, 4.9), (-1.0, 4.9), (2.5, 4.9), (5.0, 1.9), (5.0, 4.9)):
        box(f'wf{x}{z}', (x, 6.97, z), (1.5, .06, 1.6), frame); box(f'wg{x}{z}', (x, 6.94, z), (1.26, .04, 1.36), glass)
        box(f'wx{x}{z}', (x, 6.92, z), (.05, .03, 1.36), frame); box(f'wy{x}{z}', (x, 6.92, z), (1.26, .03, .05), frame)
        for s in (-1, 1): box(f'sh{x}{z}{s}', (x + s * 1.02, 6.95, z), (.42, .05, 1.6), shut)
        box(f'box{x}{z}', (x, 6.82, z - .92), (1.5, .3, .22), mat('flowerbox', '#6a4430', rough=.8))
        for k in range(5): sphere(f'fl{x}{z}{k}', (x - .6 + k * .3, 6.78, z - .74), .11, m=mat('flower' + str(k % 3), ['#ff6f8f', '#ffd25a', '#f4f7ff'][k % 3], rough=.7))
    box('doorframe', (2.5, 6.96, 1.25), (1.3, .08, 2.6), frame); box('door', (2.5, 6.92, 1.2), (1.05, .06, 2.4), mat('doorm', '#1d2b62', rough=.5))
    sphere('knob', (2.85, 6.86, 1.15), .05, m=mat('brass', '#e8c35a', rough=.25, metal=.9))
    box('step', (2.5, 6.6, .08), (1.6, .7, .16), mat('stepm', '#c9cfe0', rough=.8))
    box('lampbox', (3.45, 6.88, 2.05), (.18, .14, .3), mat('lampm', '#1a1a26', rough=.4))
    lamp = emissive('porchlit', '#ffd28a', 12.) if kind == 'evening' else mat('porchoff', '#e8e2c8', rough=.3)
    box('lampglass', (3.45, 6.8, 2.05), (.13, .04, .22), lamp)
    box('clockbase', (1.0, 6.95, 5.9), (.01, .01, .01), frame)
    # —— trees and bushes; neighbours further along ——
    leaf = mat('leaf', '#2f7a5c', rough=.9); trunk = mat('trunk', '#5a3d2c', rough=.9)
    for (x, y, s) in ((-8.5, 5.0, 1.0), (8.6, 4.2, 1.15), (-12.5, 3.2, .8), (13.0, 5.5, .9)):
        cyl(f'trunk{x}', (x, y, 1.4 * s), .22 * s, 2.8 * s, trunk)
        for k in range(4): sphere(f'can{x}{k}', (x + R.uniform(-.8, .8) * s, y + R.uniform(-.5, .5), (3.4 + R.uniform(0, 1.2)) * s), (1.5 + R.uniform(0, .5)) * s, m=leaf, sub=1)
    for k in range(9): sphere(f'bush{k}', (-6 + k * 1.4 + (1.2 if k > 4 else 0), 6.3, .45), .65, scale=(1.2, .8, .8), m=mat('bushm', '#2a6e52', rough=.9), sub=1)
    for sx in (-1, 1):
        box(f'nb{sx}', (sx * 15.5, 10.5, 3.0), (8, 5, 6), mat(f'nbw{sx}', '#7d8fbd' if sx < 0 else '#9fb0d8', rough=.8))
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=6.2, depth=2.6, location=(sx * 15.5, 10.5, 7.3), rotation=(0, 0, math.radians(45)))
        o = bpy.context.object; o.scale = (1.0, .6, 1); o.data.materials.append(roof)
        for k in range(3): box(f'nbw{sx}{k}', (sx * 15.5 - 2.6 + k * 2.6, 7.97, 3.4), (1.2, .06, 1.4), glass)
    # —— sky and light by time of day ——
    sky = {'day': '#5fa8ff', 'late': '#f0a07a', 'evening': '#141e4a', 'hot': '#6cb8ff'}[kind]
    world(sky, {'day': 1.0, 'late': .8, 'evening': .35, 'hot': 1.15}[kind])
    sun = {'day': (52, 30, 2.6, '#fff4dc'), 'late': (16, 60, 2.2, '#ffb67a'), 'evening': (8, 80, .25, '#8aa0ff'), 'hot': (62, 20, 3.6, '#fff1cc')}[kind]
    el, az, en, col = sun
    s = light('SUN', (0, 0, 20), en, col, name='sun'); s.data.angle = math.radians(2.5)
    s.rotation_euler = (math.radians(90 - el), 0, math.radians(az))
    if kind == 'evening':
        light('POINT', (3.45, 6.4, 2.1), 220, '#ffc77a', .2, name='porchlight')
        light('POINT', (-1.0, -1.2, 2.6), 160, '#ffd9a0', .4, name='standlamp')   # a string of bulbs over the stand

def stand(x0=-1.0, y0=-.6, evening=False):
    """The lemonade stand: a wooden counter, two posts, a yellow-and-white striped awning, a pitcher, cups and a tin on top."""
    wood = mat('standwood', '#c98a4a', rough=.75); dark = mat('standdark', '#8a5a2e', rough=.8)
    box('counter', (x0, y0, .5), (1.7, .7, 1.0), wood, bevel=.02)
    for k in range(5): box(f'plank{k}', (x0, y0 - .356, .12 + k * .2), (1.7, .02, .02), dark)
    box('top', (x0, y0, 1.02), (1.85, .8, .05), mat('topm', '#d9a060', rough=.6), bevel=.01)
    for sx in (-1, 1): box(f'post{sx}', (x0 + sx * .85, y0 + .3, 1.5), (.07, .07, 1.9), wood)
    for k in range(8):
        col = mat('awnY' if k % 2 == 0 else 'awnW', '#f2c230' if k % 2 == 0 else '#f6f3ea', rough=.7)
        box(f'awn{k}', (x0 - .875 + k * .25 + .125, y0 - .05, 2.45), (.25, .9, .04), col, rot=(math.radians(-14), 0, 0))
        sphere(f'scal{k}', (x0 - .875 + k * .25 + .125, y0 - .5, 2.32), .125, scale=(1, .25, .7), m=col)
    # pitcher: glass with lemonade and a lemon slice; stacked cups; a coin tin
    pg = mat('pglass', '#eef4ff', rough=.03); pg.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 1.
    cyl('pitcher', (x0 - .55, y0 + .05, 1.22), .12, .34, pg)
    cyl('lemonade', (x0 - .55, y0 + .05, 1.17), .11, .24, mat('lemon', '#ffd84a', rough=.2, emit='#ffcf3a', estr=.25))
    for k in range(3):
        for j in range(4): cyl(f'cup{k}{j}', (x0 + .25 + k * .17, y0 - .05, 1.08 + j * .045), .055 - j * .001, .1, mat('cupm', '#f6f3ea', rough=.5))
    cyl('tin', (x0 + .7, y0 + .05, 1.1), .09, .12, mat('tinm', '#3a74d8', rough=.35, metal=.6))
    box('crate', (x0 + 1.25, y0 + .1, .22), (.5, .4, .44), dark, bevel=.02)
    for k in range(6): sphere(f'lem{k}', (x0 + 1.12 + (k % 3) * .13, y0 + (k // 3) * .12, .48), .065, scale=(1.2, 1, 1), m=mat('lemfruit', '#ffd53a', rough=.5))
    if evening:
        for k in range(6): sphere(f'bulb{k}', (x0 - .8 + k * .32, y0 - .5, 2.2 - .06 * math.sin(k / 5 * math.pi)), .04, m=emissive('bulbm', '#ffe2a0', 15.))

def table():
    """The wooden table for the top-down shots (paper and marker, brush and paint); a glass of lemonade at the corner."""
    box('tabletop', (0, 0, -.03), (3, 3, .06), mat('tablewood', '#b97a44', rough=.7))
    for k in range(12): box(f'grain{k}', (0, -1.4 + k * .25, .001), (3, .006, .002), mat('grainm', '#9a6234', rough=.8))
    world('#8fc3ff', .8)
    s = light('SUN', (0, 0, 10), 2.4, '#fff4dc', name='sun'); s.rotation_euler = (math.radians(28), 0, math.radians(30)); s.data.angle = math.radians(4)
