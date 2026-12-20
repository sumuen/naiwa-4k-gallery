# 奶蛙 16:9 4K 壁纸库 (Naiwa 4K Wallpaper Gallery)

Pure static wallpaper gallery styled with Raft Paper & Carbon Ink × Naiwa Yellow.
100 vertical Naiwa illustrations outpainted to native `2048×1152` (`Qwen-Image-2.1 Turbo int8_convrot`, 8 steps, `cfg=1.0`) and upscaled to `3840×2160` (`Real-ESRGAN x4plus fp16`, tile 640).

- Zero backend, zero external CDN dependencies, zero CSS gradients/glassmorphism.
- Total size: ~85 MB across 211 static files (max single file: 3.25 MB, under Cloudflare Pages 25 MiB per-file limit).

## Deploy to Cloudflare Pages (`*.pages.dev`)

Connect this repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**:

- **Framework preset**: `None`
- **Build command**: *(leave empty)*
- **Build output directory**: `dist`

Future updates deploy automatically on `git push`.

## Local Preview

```bash
python3 -m http.server 8000 --directory dist
```
