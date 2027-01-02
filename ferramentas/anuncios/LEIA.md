# Gerador de anúncios em vídeo

Transforma `anuncios.json` em vídeos verticais (1080 × 1920) com voz, legenda e animação.

- `anuncios`: cada um tem `ganchos` e um `corpo`. Sai um vídeo por gancho.
- `fim`: encerramento usado em todos.
- `voz` é o que se fala. `texto`, se houver, é o que aparece na legenda.
- `cena`: `pc`, `conta`, `chat`, `lista`, `risco`, `foto` ou `fim`. O desenho de cada uma está em `cena.html`.

## Preparar

Precisa de Node com Playwright, ffmpeg e Python.

```bash
pip install piper-tts
V=https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/faber/medium
curl -LO $V/pt_BR-faber-medium.onnx
curl -LO $V/pt_BR-faber-medium.onnx.json
export PIPER=piper VOZ=$PWD/pt_BR-faber-medium.onnx
```

## Gerar

```bash
node gerar.js ../../videos --previa   # só imagens, para conferir
node gerar.js ../../videos            # vídeos
```
