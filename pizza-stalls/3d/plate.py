"""The gyros-stalls remake, 2.5D (locked style): one soft 3D background plate per camera, no characters; the camera saved next to it.
    W=1080 H=1920 SPP=32 /root/blender-venv/bin/python plate.py <plate> ... | ALL
"""
import bpy, sys, os, math, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
os.environ['ENGINE'] = 'CYCLES'
# plate: (day | night, camera position, look-at, lens) — the reference's camera set-ups
SHOTS = {
 'wide': ('day', (0, -7.2, 2.7), (0, 0, 1.55), 17),
 'cheap': ('day', (-1.35, -3.9, 1.75), (-1.35, .3, 1.6), 28),
 'prem': ('day', (1.65, -3.9, 1.65), (1.6, .3, 1.45), 28),
 'cheapface': ('day', (-1.35, -2.9, 1.65), (-1.35, .4, 1.45), 30),
 'spit': ('day', (1.25, -3.7, 1.75), (1.4, .4, 1.45), 28),
 'chaos': ('day', (-.2, -5.8, 1.5), (-1.3, -.2, 1.55), 26),
 'couple': ('day', (3.0, -5.0, 1.35), (2.9, -2.0, 1.05), 30),
 'premwipe': ('day', (1.3, -3.4, 1.6), (1.3, .3, 1.35), 30),
 'night': ('night', (0, -7.2, 2.7), (0, 0, 1.55), 17),
}
def build(shot):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import nc, sets, importlib; importlib.reload(nc); importlib.reload(sets); nc.MATS.clear()
    kind, A, L, lens = SHOTS[shot]
    sc = nc.render_setup(int(os.environ.get('W', 1080)), int(os.environ.get('H', 1920)), int(os.environ.get('SPP', 32)))
    sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = float(os.environ.get('EXP', .2 if kind == 'night' else 0.))
    sets.square(kind); sets.cheap(kind == 'night'); sets.premium(kind == 'night'); sets.cafe()
    cam = nc.camera(A, L, lens); d = math.dist(A, L); cam.data.dof.use_dof = True; cam.data.dof.focus_distance = d; cam.data.dof.aperture_fstop = 2.8 if d < 4 else 5.6
    out = os.path.join(HERE, '..', '2d', 'plates', shot); os.makedirs(os.path.dirname(out), exist_ok=True)
    sc.render.filepath = out + '.png'; bpy.ops.render.render(write_still=True)
    M = cam.matrix_world.inverted()
    json.dump({'m': [list(r) for r in M], 'lens': cam.data.lens, 'sensor': cam.data.sensor_height, 'w': sc.render.resolution_x, 'h': sc.render.resolution_y}, open(out + '.json', 'w'))
    print('plate', shot, flush=True)
names = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
if names == ['ALL']: names = list(SHOTS)
for n in names: build(n)
