"""토큰 → 컴포넌트 → 두 레포의 원래 위치를 잇는 데이터를 만든다.

사용: python3 -I graph.py <system 폴더> <blockgame 클론> <ccw 클론> <출력 json>
- 토큰: system/tokens.css 의 선언을 읽는다(어두운 테마 = :root, 밝은 테마 = [data-theme="light"])
- 컴포넌트 → 토큰: system/components.css(공통)와 local/<이름>/components.css(로컬)를 "@component <key>" 주석으로 나눠 var(--x) 를 센다
- 컴포넌트 → 원래 위치: system/origins.json 에 적은 원래 클래스·컴포넌트 이름이 두 레포에 나오는 횟수를 화면별로 센다
- 기본 색 → 원래 값: origins.json 의 colors 에 적은 값이 두 레포에 나오는 횟수
"""
import collections, json, os, re, subprocess, sys

system, blockgame, ccw, out = sys.argv[1:5]


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def commit(repo):
    try:
        return subprocess.run(['git', '-C', repo, 'log', '-1', '--format=%h %cs'],
                              capture_output=True, text=True).stdout.strip()
    except Exception:
        return ''


# ── 토큰 ──
DECL = re.compile(r'(--[\w-]+)\s*:\s*([^;]+);')
tokens_css = re.sub(r'/\*.*?\*/', '', read(os.path.join(system, 'tokens.css')), flags=re.S)
dark_block, light_block = tokens_css.split(':root[data-theme="light"]')
tokens = {}
for name, value in DECL.findall(dark_block):
    tokens[name[2:]] = {'value': value.strip()}
for name, value in DECL.findall(light_block):
    tokens[name[2:]]['light'] = value.strip()

PRIMITIVE = re.compile(r'^(gray|paper|red|yellow|green|blue|purple|white|black)-')


def group_of(name):
    if PRIMITIVE.match(name):
        return 'primitive'
    for prefix, group in (('text-', 'type'), ('font', 'type'), ('leading-', 'type'), ('weight-', 'type'),
                          ('ls-', 'type'), ('sp-', 'space'), ('h-', 'size'), ('r-', 'radius'),
                          ('dur-', 'motion'), ('ease-', 'motion'), ('shadow-pop', 'shadow'), ('shadow-tip', 'shadow')):
        if name.startswith(prefix):
            return group
    return 'semantic'


for name, token in tokens.items():
    token['group'] = group_of(name)

# ── 컴포넌트 → 토큰 ──
# 층: system/components.css 는 공통, local/<이름>/components.css 는 그 이름의 로컬
local_root = os.path.join(os.path.dirname(os.path.abspath(system)), 'local')
css_files = [('core', os.path.join(system, 'components.css'))]
if os.path.isdir(local_root):
    css_files += [(name, os.path.join(local_root, name, 'components.css')) for name in sorted(os.listdir(local_root))
                  if os.path.exists(os.path.join(local_root, name, 'components.css'))]
component_tokens = {}
component_tier = {}
for tier, path in css_files:
  parts = re.split(r'/\*\s*@component\s+(\w+)\s*\*/', read(path))
  for key, body in zip(parts[1::2], parts[2::2]):
    component_tier[key] = tier
    body = body.split('@media (prefers-reduced-motion')[0]
    # 컴포넌트 안에서만 쓰는 변수(--pill-x, --cols 등)는 토큰이 아니므로 뺀다
    component_tokens[key] = dict(collections.Counter(n for n in re.findall(r'var\(--([\w-]+)', body) if n in tokens))

# ── 원래 위치 ──
origins = json.loads(read(os.path.join(system, 'origins.json')))

BG_SRC = os.path.join(blockgame, 'src')
BG_SKIP = ('bots', 'holo', 'engine')


def bg_files(exts):
    for d, dirs, files in os.walk(BG_SRC):
        dirs[:] = [x for x in dirs if x not in BG_SKIP]
        for f in sorted(files):
            if f.endswith(exts):
                yield os.path.join(d, f)


def bg_area(path):
    rel = os.path.relpath(path, BG_SRC).split(os.sep)
    if rel[0] == 'modes':
        if len(rel) > 2:
            return rel[1].capitalize()
        return rel[1].rsplit('.', 1)[0]
    if rel[0] == 'ui' or rel[0] == 'ui.jsx':
        return '공용 UI'
    if rel[0] == 'App.jsx':
        return 'App'
    return '그 밖'


STRING = re.compile(r'"([^"\n]*)"|\'([^\'\n]*)\'|`([^`]*)`')
bg_class_count = collections.defaultdict(collections.Counter)  # class -> area -> n
bg_jsx_count = collections.defaultdict(collections.Counter)
for path in bg_files(('.jsx', '.js')):
    src = read(path)
    area = bg_area(path)
    for line in src.split('\n'):
        if 'className' not in line and 'class=' not in line:
            continue
        for m in STRING.finditer(line):
            for word in re.split(r'[^\w-]+', next(g for g in m.groups() if g is not None)):
                if word:
                    bg_class_count[word][area] += 1
    for name in re.findall(r'<([A-Z]\w*)(?=[\s/>])', src):
        bg_jsx_count[name][area] += 1

ccw_html = read(os.path.join(ccw, 'web', 'index.html'))
style_start, style_end = ccw_html.index('<style>'), ccw_html.index('</style>')
ccw_style = ccw_html[style_start:style_end]
ccw_rest = ccw_html[:style_start] + ccw_html[style_end:]
DOM_HINT = re.compile(r'class|id=|\$\(|querySelector|getElementById|closest\(|matches\(')
ccw_dom_lines = [line for line in ccw_rest.split('\n') if DOM_HINT.search(line)]


def ccw_count(selector):
    n = len(re.findall(re.escape(selector) + r'(?![\w-])', ccw_style))
    if re.fullmatch(r'[.#][\w-]+', selector):
        name = re.compile(r'(?<![\w-])' + re.escape(selector[1:]) + r'(?![\w-])')
        n += sum(len(name.findall(line)) for line in ccw_dom_lines)
    return n


components = {}
for key, used in component_tokens.items():
    spec = origins['components'].get(key, {})
    entry = {'tokens': used, 'tier': component_tier[key], 'origins': {}}
    if 'blockgame' in spec:
        areas = collections.Counter()
        names = []
        for cls in spec['blockgame'].get('classes', []):
            areas.update(bg_class_count.get(cls, {}))
            names.append('.' + cls)
        for name in spec['blockgame'].get('jsx', []):
            areas.update(bg_jsx_count.get(name, {}))
            names.append('<' + name + '>')
        entry['origins']['blockgame'] = {'names': names, 'total': sum(areas.values()), 'areas': dict(areas.most_common())}
    if 'ccw' in spec:
        areas = collections.Counter()
        for selector, area in spec['ccw']['selectors'].items():
            areas[area] += ccw_count(selector)
        entry['origins']['ccw'] = {'names': list(spec['ccw']['selectors']), 'total': sum(areas.values()),
                                   'areas': dict(areas.most_common())}
    components[key] = entry

# ── 이 카탈로그 자신: 시스템을 실제로 쓰는 첫 프로젝트 ──
# 화면 틀(App.jsx, graph.jsx)만 센다. components.jsx 는 컴포넌트를 보여 주는 예시라 사용으로 치지 않는다.
SELF_JSX = {'Button': 'button', 'IconButton': 'iconButton', 'Segmented': 'segmented', 'Chip': 'chip', 'Switch': 'switch',
            'Checkbox': 'checkbox', 'Slider': 'slider', 'Select': 'menu', 'Menu': 'menu', 'ActionMenu': 'menu', 'Search': 'search',
            'Kbd': 'kbd', 'Tip': 'tooltip', 'Stat': 'stat', 'KeyValue': 'keyValue', 'Well': 'well', 'Toast': 'toast',
            'Dialog': 'dialog', 'Progress': 'progress', 'Icon': 'icon'}
SELF_CLASS = {'btn': 'button', 'iconbtn': 'iconButton', 'seg': 'segmented', 'chip': 'chip', 'chips': 'chip', 'switch': 'switch',
              'check': 'checkbox', 'slider': 'slider', 'select': 'menu', 'menu': 'menu', 'pop': 'menu', 'search': 'search',
              'kbd': 'kbd', 'keys': 'kbd', 'tip': 'tooltip', 'has-tip': 'tooltip', 'stat': 'stat', 'kv': 'keyValue',
              'link': 'keyValue', 'well': 'well', 'toast': 'toast', 'dialog': 'dialog', 'progress': 'progress', 'icon': 'icon'}
SELF_AREA = {'App': '머리줄 · 사이드바', 'NavSection': '머리줄 · 사이드바', 'Pager': '이전 · 다음', 'Code': '코드 블록',
             'PlayStage': '속성 탭', 'PlayControls': '속성 탭', 'ComponentPage': '컴포넌트 페이지', 'OverviewPage': '개요',
             'TokenGraph': '토큰 그래프'}
catalog_src = os.path.join(os.path.dirname(system), 'catalog', 'src') if os.path.isabs(system) else os.path.join(system, '..', 'catalog', 'src')
self_areas = collections.defaultdict(collections.Counter)   # component -> area -> n
self_names = collections.defaultdict(set)
for name in ('App.jsx', 'graph.jsx'):
    path = os.path.join(catalog_src, name)
    if not os.path.exists(path):
        continue
    area = '그 밖'
    for line in read(path).split('\n'):
        m = re.match(r'(?:export )?(?:function|const) (\w+)', line)
        if m:
            area = SELF_AREA.get(m.group(1), '그 밖')
        if line.lstrip().startswith('//') or line.startswith('import'):
            continue
        for tag in re.findall(r'<([A-Z]\w*)(?=[\s/>]|$)', line):
            if tag in SELF_JSX:
                self_areas[SELF_JSX[tag]][area] += 1
                self_names[SELF_JSX[tag]].add('<' + tag + '>')
        for cls in re.findall(r'(?<![\w-])sd-([a-z]+(?:-tip)?)(?![\w])', line):
            if cls in SELF_CLASS:
                self_areas[SELF_CLASS[cls]][area] += 1
                self_names[SELF_CLASS[cls]].add('.sd-' + cls)
for key, areas in self_areas.items():
    if key in components:
        components[key]['origins']['sourdonut'] = {'names': sorted(self_names[key]), 'total': sum(areas.values()),
                                                    'areas': dict(areas.most_common())}

# ── 기본 색 → 원래 값 ──
HEX = re.compile(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])')


def hex_counts(text):
    counter = collections.Counter()
    for h in HEX.findall(text):
        h = h.lower()
        if len(h) == 3:
            h = ''.join(c * 2 for c in h)
        counter['#' + h] += 1
    for m in re.findall(r'rgba?\([^)]*\)', text):
        counter[re.sub(r'\s+', '', m)] += 1
    return counter


bg_text = '\n'.join(read(p) for p in bg_files(('.css', '.jsx', '.js')))
bg_hex, ccw_hex = hex_counts(bg_text), hex_counts(ccw_html)
colors = {}
for name, values in origins['colors'].items():
    colors[name] = [{'value': v, 'blockgame': bg_hex.get(v, 0), 'ccw': ccw_hex.get(v, 0)} for v in values]

data = {
    'commits': {'blockgame': commit(blockgame), 'ccw': commit(ccw)},
    'tokens': tokens,
    'colors': colors,
    'scales': origins['scales'],
    'components': components,
}
with open(out, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
print(f'graph: {len(tokens)} tokens, {len(components)} components -> {out}')
for key, entry in components.items():
    print(' ', key, {repo: o['total'] for repo, o in entry['origins'].items()})
