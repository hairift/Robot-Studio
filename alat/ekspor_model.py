"""Jalankan melalui Blender 5.3 pada berkas Draft 6, dari akar Robot Studio."""
from pathlib import Path
import bpy
import bmesh
from mathutils import Matrix

adegan = bpy.context.scene
graf = bpy.context.evaluated_depsgraph_get()
objek = [o for o in adegan.objects if o.type == 'MESH' and not o.hide_render]
bpy.ops.object.select_all(action='DESELECT')
kelompok = {}
for nama, pusat in {
    'Kepala': (0, 0, .2497),
    'Kanan': (-.06, -.0005, .2201),
    'Kiri': (.06, -.0005, .2201),
    'Badan': (0, 0, 0),
    'Dalam': (0, 0, 0)
}.items():
    if nama in bpy.data.objects:
        bpy.data.objects[nama].name += ' asli'
    induk = bpy.data.objects.new(nama, None)
    adegan.collection.objects.link(induk)
    induk.location = pusat
    induk.select_set(True)
    kelompok[nama] = induk

for asal in objek:
    nama = asal.name
    if nama.startswith(('Kepala', 'speaker', 'dudukan speaker', 'MAX98357', 'Dudukan Leher')):
        bagian = ['Kepala']
    elif nama.startswith(('lengan', 'Bahu.Lengan', 'Cube.004', '16 |')):
        bagian = ['Kanan', 'Kiri']
    elif nama.startswith(('Badan', 'Bahu.Servo', 'Kaki', 'selendang')):
        bagian = ['Badan']
    else:
        bagian = ['Dalam']
    for tujuan in bagian:
        hasil = asal.evaluated_get(graf)
        jala = bpy.data.meshes.new_from_object(hasil)
        jala.transform(hasil.matrix_world)
        if len(bagian) > 1:
            bentuk = bmesh.new()
            bentuk.from_mesh(jala)
            tanda = 1 if tujuan == 'Kanan' else -1
            bmesh.ops.delete(bentuk, geom=[v for v in bentuk.verts if v.co.x * tanda > 0], context='VERTS')
            bentuk.to_mesh(jala)
            bentuk.free()
            if not jala.polygons:
                continue
        induk = kelompok[tujuan]
        jala.transform(Matrix.Translation(-induk.location))
        anak = bpy.data.objects.new('Bagian ' + nama, jala)
        adegan.collection.objects.link(anak)
        anak.parent = induk
        anak.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(Path.cwd() / 'publik/mr-great.glb'),
    use_selection=True, export_format='GLB', export_animations=False, export_yup=True)
