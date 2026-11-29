"""The lemonade story in the locked 2.5D style (user 2026-11-29): one soft 3D background plate per shot, no characters; the camera saved next to it
(../2d/plates/<shot>.json) so the canvas film can stand the 2D mascots exactly where they belong.
    W=1080 H=1920 SPP=32 /root/blender-venv/bin/python plate.py <shot> ... | ALL      (SKIP=1: skip shots whose plate exists)
"""
import bpy, sys, os, math, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
os.environ['ENGINE'] = 'CYCLES'

# shot: (time of day | 'table', camera position, look-at, lens, width factor for pans)
SHOTS = {
 'open': ('day', (1.0, -11.5, 3.0), (.3, 2.5, 2.0), 24, 1),
 'cups': ('day', (-.2, -4.8, 1.3), (-1.0, -.3, 1.35), 28, 1),
 'paper': ('table', (0, -.02, 2.7), (0, 0, 0), 30, 1),
 'wait1': ('day', (-7.6, -6.8, 1.9), (-.6, -.6, 1.2), 26, 1),
 'wait2': ('day', (2.2, -1.9, .65), (-4.0, -1.0, 1.1), 24, 1),
 'sigh': ('late', (-1.9, -3.9, 1.5), (-1.0, -.3, 1.25), 28, 1),
 'door': ('late', (2.5, -2.6, 1.6), (2.5, 6.5, 1.5), 28, 1),
 'dad': ('late', (1.0, -4.8, 1.5), (-.35, -1.0, 1.3), 28, 1),
 'point': ('late', (-.85, -2.6, 1.05), (-1.0, -.95, .75), 32, 1),
 'think': ('late', (-1.0, -3.2, 1.1), (-1.0, 0, 1.2), 30, 1),
 'paint': ('table', (0, -.02, 2.9), (0, 0, 0), 30, 1),
 'board': ('late', (1.8, -4.6, .75), (.2, -.9, 1.15), 24, 1),
 'read': ('late', (.75, -3.0, 1.05), (.75, -1.35, 1.0), 34, 1),
 'price': ('late', (.5, -2.6, .7), (.75, -1.35, .62), 38, 1),
 'cyclist': ('late', (-3.8, -8.0, 1.15), (-.6, -1.6, 1.0), 26, 1),
 'mother': ('late', (4.8, -3.9, 1.4), (-.6, -1.6, 1.0), 26, 1),
 'pour': ('late', (-1.0, -2.9, 1.7), (-1.0, -.4, 1.15), 28, 1),
 'rush': ('late', (2.6, -10.0, 5.6), (-.5, -1.0, .8), 24, 1),
 'count': ('evening', (-.3, -3.6, 1.55), (-1.0, -.3, 1.3), 28, 1),
 'before': ('day', (-2.8, -5.6, 1.3), (-.5, -.6, 1.1), 28, 1),
 'after': ('late', (-2.8, -5.6, 1.3), (-.5, -.6, 1.1), 28, 1),
 'glass': ('hot', (-.95, -1.75, 1.3), (-1.0, -.6, 1.1), 40, 1),
 'refresh': ('hot', (-1.0, -1.55, 1.08), (-1.0, -.5, 1.22), 44, 1),
 'final': ('hot', (.9, -9.0, 2.3), (-.3, -.5, 1.5), 24, 1),
}

def build(shot):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import nc, sets, importlib; importlib.reload(nc); importlib.reload(sets); nc.MATS.clear()
    kind, A, L, lens, wf = SHOTS[shot]
    Wd, Hd = int(os.environ.get('W', 1080)), int(os.environ.get('H', 1920))
    sc = nc.render_setup(int(Wd * wf), Hd, int(os.environ.get('SPP', 32)))
    sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = float(os.environ.get('EXP', {'evening': .4}.get(kind, 0.)))
    if kind == 'table': sets.table()
    else: sets.street(kind); sets.stand(evening=kind == 'evening')
    cam = nc.camera(A, L, lens)
    d = math.dist(A, L); cam.data.dof.use_dof = True; cam.data.dof.focus_distance = d; cam.data.dof.aperture_fstop = 2.8 if d < 3 else 5.6
    out = os.path.join(HERE, '..', '2d', 'plates', shot); os.makedirs(os.path.dirname(out), exist_ok=True)
    sc.render.filepath = out + '.png'; bpy.ops.render.render(write_still=True)
    M = cam.matrix_world.inverted()
    json.dump({'m': [list(r) for r in M], 'lens': cam.data.lens, 'sensor': cam.data.sensor_height, 'w': sc.render.resolution_x, 'h': sc.render.resolution_y, 'kind': kind},
              open(out + '.json', 'w'))
    print('plate', shot, flush=True)

names = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
if names == ['ALL']: names = list(SHOTS)
for n in names:
    if os.environ.get('SKIP') and os.path.exists(os.path.join(HERE, '..', '2d', 'plates', n + '.png')): continue
    build(n)
