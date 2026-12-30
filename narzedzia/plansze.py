"""Plansze na flightsim.to: python narzedzia/plansze.py. Zdjecia z gry z flightsim.to/zdjecia, wynik 1920x1080 w flightsim.to/plansze. Nowe zdjecie = nowa linia w LISTA."""
import os
from PIL import Image, ImageDraw, ImageFont
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'flightsim.to'); W, H = 1920, 1080; MOD = '78Uranium 787-10'; POD = ['Microsoft Flight Simulator 2024']
LISTA = [('01_efb-tablet-home', ['TABLET'], ['Flight plan, weather, fuel,', 'performance and charts']),
         ('02_built-in-efb-main-menu', ['BUILT-IN', 'EFB'], ['Working pages', 'and bezel keys']),
         ('03_overhead', ['OVERHEAD'], ['More working controls']),
         ('04_fuel-jettison', ['FUEL JETTISON'], ['Visible plume, stops at', 'your FUEL TO REMAIN']),
         ('05_engines', ['ENGINES'], ['New 8K textures']),
         ('06_wheels-chocks', ['WHEELS'], ['New tyre textures', 'and wheel chocks']),
         ('07_ram-air-turbine', ['RAM AIR', 'TURBINE'], ['Own 3D model with door,', 'bay and spinning blades']),
         ('08_attendant-panel', ['ATTENDANT', 'PANEL'], ['Cabin lighting scenes', 'and door status at 1L'])]
def f(waga, r):
    t = ImageFont.truetype('C:/Windows/Fonts/bahnschrift.ttf', r); t.set_variation_by_axes([waga, 100]); return t
def szeroka(im, tyt, opis):  # zdjecie na cala szerokosc, napisy w pasie pod nim
    h = round(im.height * W / im.width); P = Image.new('RGB', (W, H), (17, 20, 25)); P.paste(im.resize((W, h), Image.LANCZOS), (0, 0)); d = ImageDraw.Draw(P); m = 70; y = h + (H - h) // 2
    d.text((m, y), ' '.join(tyt), (255, 255, 255), f(700, 104), anchor='lm'); x = m + d.textlength(' '.join(tyt), f(700, 104)) + 50; d.rectangle((x, y - 45, x + 6, y + 45), fill=(255, 176, 84))
    for i, t in enumerate(opis): d.text((x + 50, y - 27 + 54 * i), t, (188, 194, 203), f(400, 38), anchor='lm')
    d.text((W - m, y - 24), MOD, (255, 255, 255), f(700, 40), anchor='rm')
    for i, t in enumerate(POD): d.text((W - m, y + 24 + 38 * i), t, (140, 147, 158), f(400, 28), anchor='rm')
    return P
def plansza(n, tyt, opis):
    im = Image.open(f'{K}/zdjecia/{n}.jpg').convert('RGB'); 
    if im.width > 2 * im.height: return szeroka(im, tyt, opis)
    s = H / im.height if n == '03_overhead' else max(H / im.height, 1200 / im.width); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    w = min(im.width, 1300); x, y = (im.width - w) // 2, (im.height - H) // 2; P = Image.new('RGB', (W, H), (17, 20, 25)); P.paste(im.crop((x, y, x + w, y + H)), (W - w, 0))
    d = ImageDraw.Draw(P); L = W - w; m = 70; r = 170
    while max(d.textlength(t, f(700, r)) for t in tyt) > L - 2 * m: r -= 2
    yy = 330 + (2 - len(tyt)) * 80
    for t in tyt: d.text((m, yy), t, (255, 255, 255), f(700, r)); yy += round(r * 1.02)
    yy += 34; d.rectangle((m, yy, m + 90, yy + 6), fill=(255, 176, 84)); yy += 42; o = 40
    while max(d.textlength(t, f(400, o)) for t in opis) > L - 2 * m: o -= 1
    for t in opis: d.text((m, yy), t, (188, 194, 203), f(400, o)); yy += round(o * 1.35)
    q = 32
    while d.textlength(POD[-1], f(400, q)) > L - 2 * m: q -= 1
    r = 52
    while d.textlength(MOD, f(700, r)) > L - 2 * m: r -= 1
    d.text((m, H - 146 - r), MOD, (255, 255, 255), f(700, r))
    for i, t in enumerate(POD): d.text((m, H - 134 + 42 * i), t, (140, 147, 158), f(400, q))
    return P
if __name__ == '__main__':
    os.makedirs(K + '/plansze', exist_ok=True)
    for n, t, o in LISTA: plansza(n, t, o).save(f'{K}/plansze/{n}.jpg', quality=93, subsampling=0); print(n)
