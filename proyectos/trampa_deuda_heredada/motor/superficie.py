# Superficie de un campo de distancias (redes de superficie) solo con numpy; evita depender de scikit-image.
import numpy as np


def marching_cubes(F, nivel=0, spacing=(1, 1, 1), gradient_direction=None):
    F = F - nivel
    dentro = F < 0
    celdas = tuple(n - 1 for n in F.shape)
    suma = np.zeros(celdas + (3,), np.float32)
    cuenta = np.zeros(celdas, np.float32)
    cortes = []
    for eje in range(3):
        b, c = (eje + 1) % 3, (eje + 2) % 3
        menos = [slice(None)] * 3
        mas = [slice(None)] * 3
        menos[eje], mas[eje] = slice(None, -1), slice(1, None)
        i = np.argwhere(dentro[tuple(menos)] != dentro[tuple(mas)])
        j = i.copy()
        j[:, eje] += 1
        f0, f1 = F[tuple(i.T)], F[tuple(j.T)]
        punto = i.astype(np.float32)
        punto[:, eje] += f0 / (f0 - f1)
        cortes.append((eje, b, c, i, f0 < 0))
        for db in (0, -1):
            for dc in (0, -1):
                k = i.copy()
                k[:, b] += db
                k[:, c] += dc
                ok = np.all((k >= 0) & (k < np.array(celdas)), axis=1)
                np.add.at(suma, tuple(k[ok].T), punto[ok])
                np.add.at(cuenta, tuple(k[ok].T), 1)
    usadas = cuenta > 0
    indice = -np.ones(celdas, np.int64)
    indice[usadas] = np.arange(usadas.sum())
    vertices = suma[usadas] / cuenta[usadas][:, None] * np.asarray(spacing, np.float32)
    caras = []
    for eje, b, c, i, sale in cortes:
        ok = (i[:, b] > 0) & (i[:, c] > 0) & (i[:, b] < celdas[b]) & (i[:, c] < celdas[c])
        i, sale = i[ok], sale[ok]
        esquinas = []
        for db, dc in ((-1, -1), (0, -1), (0, 0), (-1, 0)):
            k = i.copy()
            k[:, b] += db
            k[:, c] += dc
            esquinas.append(indice[tuple(k.T)])
        q = np.stack(esquinas, 1)
        q[~sale] = q[~sale][:, ::-1]
        caras += [q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    return vertices, np.concatenate(caras), None, None
