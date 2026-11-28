#!/usr/bin/env python3
"""Собирает одностраничный тренажёр из частей в src/.

Артефакт публикуется одним файлом, поэтому куски склеиваются здесь,
а править удобнее по отдельности.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / 'src'
OUT = ROOT / 'dist' / 'oge-informatika-2027.html'

TITLE = 'Информатика ОГЭ 2027'
FONTS = ('https://fonts.googleapis.com/css2?'
         'family=Urbanist:wght@300..600'
         '&display=swap')

SCRIPTS = ['20-data.js', '22-theory.js', '30-generators.js', '40-robot.js',
           '50-python.js', '60-app.js']


def read(name: str) -> str:
    return (SRC / name).read_text(encoding='utf-8')


def main() -> int:
    parts = [
        f'<title>{TITLE}</title>',
        f'<link rel="stylesheet" href="{FONTS}">',
        '<style>',
        read('10-style.css').rstrip(),
        '</style>',
        '',
        read('12-markup.html').rstrip(),
        '',
    ]
    for s in SCRIPTS:
        body = read(s).rstrip()
        if '</script' in body:
            print(f'{s}: строка «</script» внутри кода сломает разметку', file=sys.stderr)
            return 1
        parts += [f'<script>\n/* {s} */\n{body}\n</script>', '']

    html = '\n'.join(parts)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(html, encoding='utf-8')

    size = OUT.stat().st_size
    print(f'{OUT.relative_to(ROOT)} — {size / 1024:.1f} КБ, {html.count(chr(10)) + 1} строк')

    # Проверочная копия в полном документе. Публикуется только OUT: там
    # шапку с charset и viewport добавляет сама платформа, поэтому в OUT
    # своих head-тегов быть не должно. Без viewport телефон раскладывает
    # страницу на 980 пунктах и потом сжимает — ровно то, что выглядит
    # как «мобильная версия просто мелкая».
    preview = OUT.with_name('_local-preview.html')
    preview.write_text(
        '<!doctype html><html lang="ru"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        '<style>:root{color-scheme:light}body{margin:0;font:14px system-ui}'
        'img{max-width:100%}[hidden]{display:none!important}</style>'
        f'</head><body>\n{html}\n</body></html>',
        encoding='utf-8')
    print(f'{preview.relative_to(ROOT)} — только для проверки, не публикуется')

    # Самостоятельный сайт (GitHub Pages отдаёт docs/ из основной ветки).
    # Вне claude.ai нет ни облака, ни «Спросить Claude»: прогресс живёт в
    # localStorage браузера, перенос между устройствами — файлом прогресса.
    site = ROOT / 'docs' / 'index.html'
    site.parent.mkdir(parents=True, exist_ok=True)
    site.write_text(
        '<!doctype html><html lang="ru"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
        '<meta name="description" content="Тренажёр ОГЭ по информатике 2027: теория, тесты и экзамен целиком.">'
        '<style>:root{color-scheme:light dark}body{margin:0;font:14px system-ui}'
        'img{max-width:100%}[hidden]{display:none!important}</style>'
        f'</head><body>\n{html}\n</body></html>',
        encoding='utf-8')
    print(f'{site.relative_to(ROOT)} — сайт для GitHub Pages, {site.stat().st_size / 1024:.1f} КБ')

    # быстрая гигиена: не осталось ли незакрытых заглушек и битых ссылок на id
    ids = set(re.findall(r'\bid="([A-Za-z0-9_-]+)"', html))
    used = set(re.findall(r"\$\('#([A-Za-z0-9_-]+)'", html))
    missing = sorted(used - ids)
    if missing:
        print('нет таких id в разметке: ' + ', '.join(missing), file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
