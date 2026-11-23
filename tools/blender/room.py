"""Optional Blender script: blender -b --python tools/blender/room.py -- output.png
Blockout only; not a production-quality environment. Not executed in current setup.
"""
import bpy,sys,math
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def cube(name,location,scale,color):
    bpy.ops.mesh.primitive_cube_add(size=1,location=location)
    obj=bpy.context.object;obj.name=name;obj.scale=scale
    mat=bpy.data.materials.new(name);mat.diffuse_color=(*color,1);obj.data.materials.append(mat)
    return obj
cube('floor',(0,0,-.1),(12,9,.2),(.21,.18,.14))
cube('wall',(0,4,3),(12,.2,6),(.55,.51,.42))
cube('desk',(0,1,1.5),(3,1.5,.2),(.28,.18,.11))
for x in [-1.3,1.3]:cube('desk_leg',(x,1,.7),(.15,.9,1.4),(.2,.14,.09))
cube('shelf',(-4,3,2.5),(2,1,5),(.25,.19,.12))
bpy.ops.object.light_add(type='AREA',location=(4,-2,7));bpy.context.object.data.energy=1700;bpy.context.object.data.shape='DISK';bpy.context.object.data.size=5
bpy.ops.object.camera_add(location=(8,-11,6));camera=bpy.context.object;camera.rotation_euler=(Vector((0,1,2))-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.lens=40
scene=bpy.context.scene;scene.camera=camera;scene.render.engine='CYCLES';scene.cycles.samples=32;scene.render.resolution_x=5760;scene.render.resolution_y=3240;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.film_transparent=True
scene.render.filepath=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '//study-blockout.png'
bpy.ops.render.render(write_still=True)
