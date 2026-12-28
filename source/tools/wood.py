# Poly Haven 「Rough Wood」(Rob Tuytel, CC0) 의 빛깔과 높이를 한 장으로 묶는다: R 밝기, G 높이, B 누런 정도. 평균은 모두 0.5
# 쓰는 법: python3 wood.py <diff_1k.jpg> <disp_1k.png> → src/wood.data.js
import sys, io, base64, numpy as np
from PIL import Image
from pathlib import Path
N = 640
c = np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((N, N), 3), float) / 255
d = Image.open(sys.argv[2]); d = np.asarray(d, float); d = d if d.ndim == 2 else d[..., 0]
d = np.asarray(Image.fromarray(((d - d.min()) / np.ptp(d) * 255).astype('uint8')).resize((N, N), 3), float) / 255
def flat(x, s=70):  # 큰 얼룩은 덜어 되풀이가 눈에 띄지 않게 한다. 가장자리는 이어지게 둔다
    k = np.fft.fftfreq(N)[:, None] ** 2 + np.fft.rfftfreq(N)[None] ** 2
    return x - 0.75 * np.fft.irfft2(np.fft.rfft2(x) * np.exp(-2 * (np.pi * s) ** 2 * k), s=(N, N))
def norm(x, g): x = x - x.mean(); return np.clip(0.5 + x / x.std() * g, 0, 1)
L = (c ** 2.2) @ [0.3, 0.59, 0.11]; w = c[..., 0] - c[..., 2]
o = np.stack([norm(flat(np.log(L + 0.02)), 0.17), norm(flat(d), 0.17), norm(flat(w), 0.15)], -1)
b = io.BytesIO(); Image.fromarray((o * 255).round().astype('uint8')).save(b, 'JPEG', quality=80, subsampling=0)
Path(__file__).parents[1].joinpath('src/wood.data.js').write_text("// Poly Haven 「Rough Wood」, Rob Tuytel, CC0. tools/wood.py 로 만든 것\nexport const WOOD = '" + base64.b64encode(b.getvalue()).decode() + "';\n"); print(len(b.getvalue()))
