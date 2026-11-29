"""The gyros-stalls remake (user 2026-11-29: "remake this exactly, with our mascots, chicken gyros instead of pizza"), 2.5D style:
the reference's old-town square at sunset with two stalls side by side, shifted to our blue world with its warm lights kept.
Both stalls face -y with their counter fronts at y 0: the cheap red stall at x -1.35 („1500 Ft GYROS”), the premium wooden kiosk at x +1.35 („6000 Ft GYROS”).
Counter tops at z 1.05. A café table for the couple at (2.9, -2.1). kind: 'day' (sunset) or 'night' (the cheap stall's shutter down)."""
import bpy, math, random, os
from nc import box, cyl, sphere, mat, emissive, light, world, hexc, cobble_mat
HERE = os.path.dirname(os.path.abspath(__file__)); R = random.Random(7)
FONT = os.path.join(HERE, '..', '2d', 'fonts', 'Montserrat-Bold.ttf')

def text(name, body, loc, size, m, extrude=.02):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = body; cu.size = size; cu.extrude = extrude; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    cu.font = bpy.data.fonts.load(FONT, check_existing=True)
    o = bpy.data.objects.new(name, cu); o.location = loc; o.rotation_euler = (math.radians(90), 0, 0); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o

def square(kind='day'):
    night = kind == 'night'
    box('ground', (0, 4, -.05), (60, 40, .1), cobble_mat('cobble', c='#3a3f6a' if not night else '#232850', scale=7.))
    # the old town behind: blue-lilac facades with warm lit windows, balconies with flowers, a dome far off
    lit = emissive('winlit', '#ffcf86', 3.5 if night else 1.6); dark = mat('windark', '#2a3466', rough=.3)
    for k, (x, w, h, col) in enumerate(((-9, 5, 9, '#6f7fb8'), (-4.2, 4.4, 11, '#8592c6'), (0, 4, 10, '#7584bd'), (4.2, 4.4, 12, '#8a97cc'), (9, 5, 9.5, '#6c7bb4'))):
        box(f'fac{k}', (x, 11, h / 2), (w, 3, h), mat(f'facm{k}', col, rough=.85))
        for i in range(3):
            for j in range(1, int(h / 2.4)):
                box(f'w{k}_{i}_{j}', (x - w / 3 + i * w / 3, 9.47, j * 2.4 + .4), (.8, .06, 1.25), lit if R.random() < .45 else dark)
        box(f'roof{k}', (x, 11, h + .25), (w + .3, 3.3, .5), mat('roofm', '#3a2f5a', rough=.8))
    sphere('dome', (-2.5, 30, 12.5), 3.0, scale=(1, 1, .9), m=mat('domem', '#9aa6d6', rough=.7)); box('drum', (-2.5, 30, 10), (4.6, 4.6, 5), mat('domem', '#9aa6d6'))
    for k in range(18): sphere(f'flw{k}', (R.uniform(-11, 11), 9.4, R.uniform(3, 9)), .25, m=mat('flowm' + str(k % 3), ['#ff6f8f', '#ffd25a', '#e85aa8'][k % 3], rough=.8), sub=1)
    # street lamps with warm glow
    for x in (-5.5, 5.5):
        cyl(f'lp{x}', (x, 3, 1.8), .06, 3.6, mat('iron', '#1a1a26', rough=.4)); sphere(f'lb{x}', (x, 3, 3.7), .2, m=emissive('lampglow', '#ffd28a', 14.))
        light('POINT', (x, 2.8, 3.5), 260 if night else 120, '#ffc77a', .3, name=f'll{x}')
    if night:
        world('#0f1a46', .45); s = light('SUN', (0, 0, 20), .35, '#8aa0ff', name='moon'); s.rotation_euler = (math.radians(55), 0, math.radians(-30))
    else:
        world('#e8907a', .55)   # the warm sunset sky of the reference
        s = light('SUN', (0, 0, 20), 2.6, '#ffb070', name='sun'); s.rotation_euler = (math.radians(72), 0, math.radians(200)); s.data.angle = math.radians(3)
        light('AREA', (0, -8, 6), 900, '#ffd2b0', 10, rot=(math.radians(60), 0, 0), name='fill')

def cheap(night=False):
    x0 = -1.35; red = mat('cheapred', '#c8323a', rough=.6); redd = mat('cheapredd', '#8e1f26', rough=.7)
    box('ccounter', (x0, .35, .52), (2.4, .7, 1.04), red, bevel=.02); box('ctop', (x0, .35, 1.07), (2.5, .8, .06), mat('ctopm', '#d84a4a', rough=.5))
    for sx in (-1, 1): box(f'cpost{sx}', (x0 + sx * 1.18, .35, 1.6), (.08, .08, 3.2), redd)
    box('cback', (x0, 1.3, 1.6), (2.4, .1, 3.2), mat('cbackm', '#5a2a2a', rough=.8))
    box('ccanopy', (x0, .25, 3.3), (2.7, 1.9, .08), red, rot=(math.radians(-8), 0, 0)); box('cvalance', (x0, -.62, 3.05), (2.7, .04, .36), red)
    box('csign', (x0, -.66, 2.62), (2.1, .06, .55), mat('csignm', '#f6eedc', rough=.6)); box('csignf', (x0, -.64, 2.62), (2.2, .04, .63), redd)
    text('csignt', '1500 Ft GYROS', (x0, -.7, 2.62), .32, mat('ctext', '#c8323a', rough=.5))
    for k in range(9): sphere(f'cbulb{k}', (x0 - 1.1 + k * .275, -.6, 2.3 - .08 * math.sin(k / 8 * math.pi)), .045, m=emissive('bulbm', '#ffe2a0', 12. if not night else 16.))
    # stacks of takeaway boxes, the spit with its glowing heater behind
    card = mat('card', '#c9a06a', rough=.8)
    for (bx, by, n) in ((x0 - .95, .9, 12), (x0 + .95, .95, 14), (x0 + .7, .95, 9), (x0 - .7, .9, 7)):
        for j in range(n): box(f'cb{bx}{j}', (bx, by, 1.12 + j * .09), (.32, .3, .08), card)
    if not night:
        cyl('cspit', (x0 - .15, .95, 1.75), .015, 1.3, mat('steel', '#c8ccd8', metal=1., rough=.25))
        bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=.11, radius2=.17, depth=.55, location=(x0 - .15, .95, 1.5)); o = bpy.context.object; o.data.materials.append(mat('meat', '#6e3a1a', rough=.85))
        for k in range(6): cyl(f'cring{k}', (x0 - .15, .95, 1.27 + k * .09), .115 + k * .011, .015, mat('meatd', '#4a2410', rough=.9))
        box('cheat', (x0 - .15, 1.25, 1.55), (.5, .06, .8), emissive('heat', '#ff7a2a', .5))
        light('POINT', (x0, .1, 2.0), 90, '#ffd0a0', .4, name='cstall')
    else:   # day end: the shutter is down
        box('cshutter', (x0, .02, 1.65), (2.36, .05, 3.0), mat('shutterm', '#a02a30', rough=.55))
        for k in range(26): box(f'csl{k}', (x0, -.01, .2 + k * .115), (2.36, .02, .02), mat('shutterl', '#6e1a20', rough=.7))
        for k in range(5): box(f'cfb{k}', (x0 - .9 + k * .45, -.6 - (k % 2) * .25, .04 + (k % 3) * .04), (.32, .3, .07), card, rot=(0, 0, R.uniform(-.6, .6)))
        box('crate1', (x0 - .55, -.55, .2), (.45, .4, .4), mat('cratem', '#8a5a2e', rough=.8)); box('crate2', (x0 - .1, -.5, .2), (.45, .4, .4), mat('cratem', '#8a5a2e'))

def premium(night=False):
    x0 = 1.35; wood = mat('pwood', '#5a3420', rough=.6); woodl = mat('pwoodl', '#7a4a2a', rough=.6); gold = mat('gold', '#e8c35a', rough=.25, metal=.9)
    box('pcounter', (x0, .35, .52), (2.4, .7, 1.04), wood, bevel=.02)
    for k in range(2): box(f'ppanel{k}', (x0 - .58 + k * 1.16, -.01, .52), (1.0, .02, .78), woodl)
    box('ptop', (x0, .35, 1.08), (2.5, .8, .07), mat('marble', '#e6e2da', rough=.25))
    for sx in (-1, 1): box(f'ppost{sx}', (x0 + sx * 1.18, .35, 1.65), (.14, .14, 3.3), wood)
    box('pback', (x0, 1.35, 1.65), (2.4, .1, 3.3), mat('pbackm', '#3a2418', rough=.8))
    box('pboard', (x0, -.05, 2.95), (2.6, .2, .85), wood, bevel=.04); box('pboardin', (x0, -.16, 2.95), (2.2, .02, .55), mat('pboardm', '#2a1810', rough=.6))
    text('psignt', '6000 Ft GYROS', (x0, -.19, 2.95), .3, gold)
    for k in range(10): sphere(f'plant{k}', (x0 - 1.0 + k * .22, .0, 3.45 + .1 * math.sin(k)), .2, m=mat('plantm', '#3f7a4a', rough=.9), sub=1)
    box('pplanter', (x0 + .3, .05, 3.42), (1.2, .3, .2), mat('terra', '#a8583a', rough=.8))
    for sx in (-1, 1):
        cyl(f'plant{sx}', (x0 + sx * 1.32, -.25, 2.45), .1, .28, mat('brass', '#c8a04a', metal=.8, rough=.3)); sphere(f'plg{sx}', (x0 + sx * 1.32, -.25, 2.45), .08, m=emissive('lantern', '#ffcf86', 18.))
        light('POINT', (x0 + sx * 1.32, -.4, 2.4), 70, '#ffc77a', .2, name=f'plantl{sx}')
    for k in range(3): cyl(f'pend{k}', (x0 - .7 + k * .7, .5, 2.35), .12, .1, mat('brass', '#c8a04a')); sphere(f'pendb{k}', (x0 - .7 + k * .7, .5, 2.28), .05, m=emissive('lantern', '#ffcf86', 18.))
    # the back: a glowing charcoal grill and the premium spit, shelves with jars, a basil pot and tomatoes on the counter
    cyl('pspit', (x0 + .45, 1.0, 1.85), .015, 1.4, mat('steel', '#c8ccd8', metal=1., rough=.25))
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=.12, radius2=.18, depth=.6, location=(x0 + .45, 1.0, 1.55)); o = bpy.context.object; o.data.materials.append(mat('meatp', '#7a4220', rough=.8))
    for k in range(6): cyl(f'pring{k}', (x0 + .45, 1.0, 1.3 + k * .1), .125 + k * .011, .015, mat('meatd', '#4a2410', rough=.9))
    box('pgrill', (x0 + .45, 1.3, 1.6), (.6, .08, .95), emissive('ember', '#ff6a1a', .6))
    light('POINT', (x0 + .45, .7, 1.7), 40, '#ff9a4a', .3, name='pember')
    for j in range(2):
        box(f'shelf{j}', (x0 - .55, 1.25, 1.6 + j * .45), (1.0, .2, .03), woodl)
        for k in range(5): cyl(f'jar{j}{k}', (x0 - .95 + k * .2, 1.22, 1.68 + j * .45), .05, .14, mat('jarm' + str(k % 3), ['#d8b060', '#9a3a2a', '#3a6a3a'][k % 3], rough=.3))
    cyl('pot', (x0 - .9, .35, 1.2), .11, .18, mat('terra', '#a8583a')); sphere('basil', (x0 - .9, .35, 1.38), .17, m=mat('basilm', '#3f8a3a', rough=.8), sub=1)
    cyl('bowl', (x0 + .95, .25, 1.14), .12, .06, mat('bowlm', '#f4f1e6', rough=.4))
    for k in range(4): sphere(f'tom{k}', (x0 + .9 + (k % 2) * .08, .22 + (k // 2) * .07, 1.19), .04, m=mat('tomm', '#d83a2a', rough=.4))
    cyl('oilcan', (x0 - .6, .3, 1.2), .05, .2, mat('brass', '#c8a04a'))
    if night: box('ptowel', (x0 + .2, .25, 1.12), (.25, .2, .02), mat('towel', '#f4f1e6', rough=.9))

def cafe():   # the couple's little table in front of the premium stall
    wood = mat('tablewood', '#7a4a2a', rough=.6)
    cyl('ctab', (2.9, -2.1, .76), .5, .05, wood); cyl('cleg', (2.9, -2.1, .38), .05, .76, mat('iron', '#1a1a26'))
    box('napkin', (3.15, -2.25, .79), (.3, .3, .005), mat('check', '#c8323a', rough=.8))
    cyl('candle', (2.75, -1.9, .85), .06, .14, mat('cglass', '#e8e2c8', rough=.2)); sphere('flame', (2.75, -1.9, .9), .03, m=emissive('flamem', '#ffcf86', 20.))
    cyl('pot2', (3.2, -1.85, .86), .08, .14, mat('terra', '#a8583a')); sphere('basil2', (3.2, -1.85, 1.0), .12, m=mat('basilm', '#3f8a3a'), sub=1)
