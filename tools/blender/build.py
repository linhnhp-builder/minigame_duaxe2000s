"""Chạy: python tools/blender/build.py [common 0 1 ... 9]. Cần: pip install bpy"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit; from kit import *
import importlib
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/assets/world/')
want = sys.argv[1:] or ['common']+[str(i) for i in range(10)]
setup()
for w in want:
    if w == 'common': importlib.import_module('common').build(OUT+'common.bin')
    else: importlib.import_module('places').build(int(w), OUT+f'world-{w}.bin')
