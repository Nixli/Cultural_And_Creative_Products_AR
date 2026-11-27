"""Model dimensions in metres. Blender front is -Y; exported front is +Z."""

from dataclasses import dataclass
from math import pi

SCALE = .01
COLUMNS = 12
HALL_RADIUS = 12.1


@dataclass(frozen=True)
class Roof:
    name: str
    profile: tuple
    support: float
    brackets: int
    ar_ridges: int
    hd_ridges: int
    band: float

    @property
    def rim(self):
        return self.profile[-1]


# From inner spring line to eave. Intermediate sections follow a cubic curve.
ROOFS = (
    Roof("Upper", ((.95, 34.9), (1.85, 32.75), (3.48, 30.93), (5.7, 29.48),
                   (7.85, 28.47), (9.62, 27.96), (10.53, 27.8)), 7.18, 32, 80, 144, 1.48),
    Roof("Middle", ((6.65, 24.48), (7.68, 23.64), (9.52, 22.73),
                    (11.56, 22.05), (13.18, 21.74), (14.1, 21.72)), 9.81, 40, 104, 184, 1.45),
    Roof("Lower", ((9.14, 18.53), (10.7, 17.51), (12.37, 16.63), (14.31, 16.03),
                   (15.53, 15.78), (16.36, 15.77)), 12.43, 48, 120, 216, 1.67),
)


@dataclass(frozen=True)
class Terrace:
    name: str
    radius: float
    base: float
    top: float
    stair_width: float
    stair_run: float
    relief: str


TERRACES = (
    Terrace("Lower", 45.5, 0, 1.86, 10.5, 3.42, "cloud"),
    Terrace("Middle", 40, 1.86, 3.73, 9.9, 3.27, "phoenix"),
    Terrace("Upper", 34, 3.73, 5.6, 9.2, 3.12, "dragon"),
)
STAIR_ANGLES = tuple(i * pi / 2 for i in range(4))
TREADS = 9
RAIL_PANELS = 108

FINIAL_PROFILE = ((0, 35.55), (.62, 35.55), (.69, 35.63), (.68, 35.78),
                  (.53, 35.91), (.46, 36.04), (.49, 36.17), (.62, 36.26),
                  (.73, 36.54), (.84, 36.86), (.89, 37.18), (.85, 37.51),
                  (.68, 37.83), (.37, 38.04), (0, 38.10))
PLAQUE_CENTER = (0, -9.55, 25.69)
PLAQUE_SIZE = (2.67, 3.08)

# Local Blender coordinates, camera azimuth looking toward the model, elevation and zoom.
HOTSPOTS = (
    ("finial", "GoldenFinial", "finial", (0, -.88, 37.15), 10, 17, 4.2),
    ("blue_roof", "RoofLower", "eaves", (9.07, -10.07, 16.23), 42, 22, 2.7),
    ("dougong", "DougongLower", None, (7.36, -11.02, 14.52), 34, -8, 3.5),
    ("painted_beams", "PaintedBeams", None, (-5.34, -11.29, 13.22), -25, 4, 3.4),
    ("plaque", "MainPlaque", None, (0, -9.98, 25.68), 0, 3, 4),
    ("columns", "MainColumns", None, (3.13, -12.12, 9.2), 15, 3, 3.4),
    ("marble_platform", "MarblePlatform", "terrace", (18.8, -35.36, 3.35), 28, 9, 2.7),
    ("imperial_ramp", "ImperialRamp", None, (0, -35.65, 4.62), 0, 24, 3.2),
)


def gltf_point(point):
    x, y, z = point
    return [round(x * SCALE, 6), round(z * SCALE, 6), round(-y * SCALE, 6)]
