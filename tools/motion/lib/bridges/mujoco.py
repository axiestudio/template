import json
import math
import sys

import mujoco

if len(sys.argv) < 3:
    print("usage: mujoco.py <scene.json> <trajectory.json>", file=sys.stderr)
    sys.exit(2)

with open(sys.argv[1], "r", encoding="utf-8") as handle:
    scene = json.load(handle)

if scene.get("joints"):
    print("mujoco bridge does not map 2D joints; use --engine corbi for joint scenes", file=sys.stderr)
    sys.exit(1)

geoms = []
free_bodies = []
for index, body in enumerate(scene["bodies"]):
    static = body.get("static", False)
    color = body.get("color", "#94A3B8").lstrip("#")
    rgba = [int(color[i : i + 2], 16) / 255.0 for i in (0, 2, 4)] + [1.0]
    if body["shape"] == "circle":
        geom = 'type="sphere" size="%f"' % body["r"]
        half = None
    else:
        geom = 'type="box" size="%f %f 0.25"' % (body["w"] / 2.0, body["h"] / 2.0)
        half = (body["w"] / 2.0, body["h"] / 2.0)
    restitution = body.get("restitution", 0.2)
    friction = body.get("friction", 0.45)
    solref = "0.02 1"
    if static:
        geoms.append(
            '<geom %s pos="%f %f 0" rgba="%s" friction="%f 0.005 0.0001" solref="%s"/>'
            % (geom, body["x"], body["y"], " ".join("%.3f" % c for c in rgba), friction, solref)
        )
    else:
        free_bodies.append((index, body, geom, rgba, friction, solref, restitution))

xml_parts = [
    "<mujoco>",
    '<option timestep="0.008333" gravity="%f %f 0" integrator="implicitfast"/>' % (scene["gravity"][0], scene["gravity"][1]),
    "<worldbody>",
]
xml_parts.extend(geoms)
for index, body, geom, rgba, friction, solref, restitution in free_bodies:
    xml_parts.append(
        '<body name="b%d" pos="%f %f 0">' % (index, body["x"], body["y"])
    )
    xml_parts.append("<freejoint/>")
    xml_parts.append(
        '<geom %s rgba="%s" friction="%f 0.005 0.0001" solref="%s"/>'
        % (geom, " ".join("%.3f" % c for c in rgba), friction, solref)
    )
    xml_parts.append("</body>")
xml_parts.append("</worldbody></mujoco>")

model = mujoco.MjModel.from_xml_string("\n".join(xml_parts))
data = mujoco.MjData(model)
mujoco.mj_forward(model, data)

fps = scene.get("fps", 30)
duration = scene["duration"]
frame_count = int(round(duration * fps))
total_steps = int(round(duration * 120))
frames = []


def read_frame(time):
    states = []
    for index, body, *_rest in free_bodies:
        address = model.jnt_qposadr[model.body_jntadr[model.body("b%d" % index).id]]
        x = float(data.qpos[address])
        y = float(data.qpos[address + 1])
        qw = float(data.qpos[address + 3])
        qz = float(data.qpos[address + 6])
        angle = 2.0 * math.atan2(qz, qw)
        states.append([index, x, y, angle])
    by_index = {index: [x, y, angle] for index, x, y, angle in states}
    frames.append({"t": time, "bodies": [by_index.get(i, [0.0, 0.0, 0.0]) for i in range(len(scene["bodies"]))]})


read_frame(0.0)
frame_index = 1
for step in range(1, total_steps + 1):
    mujoco.mj_step(model, data)
    if frame_index < frame_count and step / 120.0 >= frame_index / fps - 1e-9:
        read_frame(frame_index / fps)
        frame_index += 1

trajectory = {
    "name": scene["name"],
    "engine": "mujoco",
    "dt": 1 / 120.0,
    "fps": fps,
    "duration": duration,
    "frames": frames,
    "bodies": [
        {
            "id": body.get("id", "body-%d" % index),
            "shape": body["shape"],
            "r": body.get("r"),
            "w": body.get("w"),
            "h": body.get("h"),
            "static": body.get("static", False),
            "color": body.get("color"),
        }
        for index, body in enumerate(scene["bodies"])
    ],
    "events": [],
}
with open(sys.argv[2], "w", encoding="utf-8") as handle:
    json.dump(trajectory, handle)
print("mujoco: %d bodies -> %d frames" % (len(scene["bodies"]), len(frames)))
