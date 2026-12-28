"""Small synthetic fixtures for topology only, never exported as municipal data."""

from unittest import TestCase

import numpy as np
from shapely import Polygon
from shapely.affinity import translate

from foundations import ORIGIN, adapt, mesh, overlay


class ContactTests(TestCase):
    def setUp(self):
        self.vertices = [[0, 0, 0], [10, 0, 4], [0, 10, 0], [10, 10, 7]]
        self.terrain = mesh(self.vertices, [[0, 1, 2], [1, 3, 2]])
        self.poly = translate(
            Polygon(
                [(1, 1), (9, 1), (9, 9), (1, 9)],
                holes=[[(3, 3), (3, 7), (7, 7), (7, 3)]],
            ),
            *ORIGIN,
        )
        self.tri = overlay(np.array([self.poly]), self.terrain)[0]

    def test_courtyard_and_breakline(self):
        status, (vertices, faces) = adapt(self.poly, self.tri, 2, 8)
        self.assertEqual(status, "adapted")
        m = mesh(vertices, faces)
        self.assertTrue(m.is_volume)
        self.assertAlmostEqual(m.area_faces[m.face_normals[:, 1] > 0].sum(), 48)
        self.assertAlmostEqual(m.bounds[1, 1], 10)

    def test_gap(self):
        self.assertEqual(adapt(self.poly, self.tri[:-1], 2, 8), ("missing", None))

    def test_low_top(self):
        self.assertEqual(adapt(self.poly, self.tri, 2, 2), ("clearance", None))

    def test_within(self):
        self.tri[:, :, 2] = 2.5
        self.assertEqual(adapt(self.poly, self.tri, 2, 8), ("within", None))
