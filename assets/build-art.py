# PROTOTYPE - NOT FOR PRODUCTION
# Rebuilds assets/art.js: every .webp in assets/ embedded as a data URL, keyed by file name
# (so the game plays offline from one folder, even opened as a file). Run: python assets/build-art.py
import base64, os
here = os.path.dirname(os.path.abspath(__file__))
parts = []
for f in sorted(os.listdir(here)):
    if f.endswith('.webp'):
        with open(os.path.join(here, f), 'rb') as fh:
            parts.append("  '%s': 'data:image/webp;base64,%s'" % (f[:-5], base64.b64encode(fh.read()).decode()))
with open(os.path.join(here, 'art.js'), 'w', newline='\n') as fh:
    fh.write('// PROTOTYPE - NOT FOR PRODUCTION\n// Built by assets/build-art.py from the .webp files in assets/. Do not edit by hand.\nwindow.ART = {\n' + ',\n'.join(parts) + '\n};\n')
print(len(parts), 'pictures,', os.path.getsize(os.path.join(here, 'art.js')), 'bytes')
