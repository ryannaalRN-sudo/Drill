#!/usr/bin/env python3
# Images de démarrage iOS (icons/lancement) : le dégradé de l’écran de lancement de Drill,
# calculé sans bruit pour des PNG légers. À relancer depuis la racine du dépôt si le dégradé change.
# Lancer : python3 outils/images_lancement.py
import numpy as np
from PIL import Image
TAILLES = [(375,667,2),(414,736,3),(375,812,3),(414,896,2),(414,896,3),(390,844,3),(428,926,3),
           (393,852,3),(430,932,3),(402,874,3),(440,956,3),(420,912,3)]
hexa = lambda h: np.array([int(h[i:i+2],16) for i in (1,3,5)], float)
A, B, C = hexa('#20BDA1'), hexa('#0E9384'), hexa('#0A3556')
MENTHE = np.array([127,245,221], float)
for w, h, d in TAILLES:
    W, H = w*d, h*d
    y = (np.arange(H) + .5) / H
    lin = np.where((y <= .45)[:,None], A + (B-A)*(y/.45)[:,None], B + (C-B)*((y-.45)/.55)[:,None])   # H×3
    img = np.repeat(lin[:,None,:], W, axis=1)
    X = (np.arange(W) + .5)[None,:]; Y = (np.arange(H) + .5)[:,None]
    t = np.sqrt(((X - .25*W)/(.7*W))**2 + ((Y - .3*H)/(.4*H))**2)
    a = np.clip(.28 * (1 - t/.7), 0, .28)[:,:,None]
    img = img*(1-a) + MENTHE*a
    Image.fromarray(np.round(img).astype(np.uint8)).save(f'icons/lancement/{W}x{H}.png', optimize=True)
