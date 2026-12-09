"""Sourdough 스캐너: 디자인 시스템과 그것을 쓰는 제품들을 읽어 카탈로그 데이터를 만든다.

사용: python3 -I scan.py <프로젝트 폴더> [--repo <제품 id>=<클론 경로> ...]
프로젝트 폴더의 sourdough.config.json 을 읽는다. 무엇을 읽는지는 모두 그 설정이 정한다.

- 토큰: system.tokens 의 CSS 변수. lightSelector 블록이 있으면 밝은 테마 값으로 함께 읽는다
- 토큰 묶음: tokenGroups 의 정규식을 위에서부터 맞춰 보고 처음 맞는 묶음에 넣는다
- 컴포넌트 → 토큰: tiers 의 각 CSS 를 "@component <key>" 주석으로 나눠 var(--x) 를 센다. 어느 파일에 있는지가 그 컴포넌트의 층이다
- 컴포넌트 → 사용 현황: products 마다 scan 방식으로 원래 클래스·컴포넌트 이름이 나오는 횟수를 화면별로 센다
- 기본 색 → 원래 값: origins.colors 의 값이 colorSources 제품들에 나오는 횟수
"""
import collections, importlib.util, json, os, re, subprocess, sys

project = os.path.abspath(sys.argv[1])
repos = dict(arg.split('=', 1) for arg in sys.argv[2:] if '=' in arg)


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def at(*parts):
    """프로젝트 안의 경로. "@<제품 id>/..." 로 시작하면 --repo 로 받은 그 제품의 클론 안 경로"""
    first = parts[0]
    if first.startswith('@') and '/' in first:
        rid, rest = first[1:].split('/', 1)
        if rid in repos:
            return os.path.join(repos[rid], rest, *parts[1:])
    return os.path.join(project, *parts)


config = json.loads(read(at('sourdough.config.json')))
system = config['system']

# 프로젝트 플러그인: 정해진 방식으로 읽을 수 없는 시스템(Tailwind 테마, TSX 컴포넌트 등)을 위해 프로젝트가 함수를 준다
#   tokens(ctx) -> {name: {value, light?}}       CSS 밖의 토큰을 더한다
#   components(ctx) -> {key: {tokens: {name: n}, tier}}   컴포넌트 → 토큰, 층을 직접 정한다
#   product_<scan.function>(ctx, product, root) -> {key: (names, Counter(area -> n))}   scan.type 이 "plugin" 인 제품
plugin = None
if config.get('plugin'):
    spec = importlib.util.spec_from_file_location('sourdough_plugin', at(config['plugin']))
    plugin = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(plugin)
ctx = {'project': project, 'repos': repos, 'config': config, 'at': at, 'read': read}


def commit(repo):
    try:
        return subprocess.run(['git', '-C', repo, 'log', '-1', '--format=%h %cs'], capture_output=True, text=True).stdout.strip()
    except Exception:
        return ''


# ── 토큰 ──
DECL = re.compile(r'(--[\w-]+)\s*:\s*([^;]+);')
tokens_css = re.sub(r'/\*.*?\*/', '', read(at(system['tokens'])), flags=re.S)


def block(css, selector):
    """선택자 뒤 { } 한 덩어리의 안쪽(중첩 괄호 포함)"""
    start = css.index(selector)
    i = css.index('{', start) + 1
    depth = 1
    for j in range(i, len(css)):
        depth += {'{': 1, '}': -1}.get(css[j], 0)
        if depth == 0:
            return css[i:j]
    return css[i:]


light_selector = system.get('lightSelector')
if system.get('darkSelector'):
    dark_block, light_block = block(tokens_css, system['darkSelector']), block(tokens_css, light_selector) if light_selector else ''
else:
    dark_block, light_block = (tokens_css.split(light_selector, 1) + [''])[:2] if light_selector else (tokens_css, '')
tokens = {}
for name, value in DECL.findall(dark_block):
    tokens[name[2:]] = {'value': value.strip()}
for name, value in DECL.findall(light_block):
    tokens.setdefault(name[2:], {'value': value.strip()})['light'] = value.strip()
if plugin and hasattr(plugin, 'tokens'):
    tokens.update(plugin.tokens(ctx))
groups = [(g['id'], re.compile(g.get('match') or '')) for g in config['tokenGroups']]
for name, token in tokens.items():
    token['group'] = next(gid for gid, rx in groups if rx.search(name))

# ── 컴포넌트 → 토큰, 층 ──
component_tokens, component_tier = {}, {}
for tier in system['tiers']:
    path = at(tier['css']) if tier.get('css') else ''
    if not os.path.exists(path):
        continue
    parts = re.split(r'/\*\s*@component\s+(\w+)\s*\*/', read(path))
    for key, body in zip(parts[1::2], parts[2::2]):
        component_tier[key] = tier['id']
        body = body.split('@media (prefers-reduced-motion')[0]
        # 컴포넌트 안에서만 쓰는 변수(--pill-x 등)는 토큰이 아니므로 뺀다
        component_tokens[key] = dict(collections.Counter(n for n in re.findall(r'var\(--([\w-]+)', body) if n in tokens))

if plugin and hasattr(plugin, 'components'):
    for key, entry in plugin.components(ctx).items():
        component_tokens[key] = {n: c for n, c in entry['tokens'].items() if n in tokens}
        component_tier[key] = entry['tier']

origins = json.loads(read(at(system['origins']))) if system.get('origins') else {'components': {}, 'colors': {}, 'scales': {}}


# ── 제품 읽기: 방식마다 (제품, 컴포넌트 key) → {names, areas} 를 돌려준다 ──
def product_root(product):
    """제품을 읽기 시작할 폴더. 레포가 있는 제품은 --repo 로 받은 클론 안의 scan.root, 없으면 프로젝트 안의 scan.root"""
    base = repos.get(product.get('repoId', product['id'])) if 'repo' in product else project
    return os.path.join(base, product['scan'].get('root', '.')) if base else None


def walk(root, exts, skip=()):
    for d, dirs, files in os.walk(root):
        dirs[:] = [x for x in dirs if x not in skip and x != 'node_modules']
        for f in sorted(files):
            if f.endswith(tuple(exts)):
                yield os.path.join(d, f)


def area_by_rules(rel, rules, default):
    for rule in rules:
        m = re.search(rule['match'], rel)
        if m:
            area = m.expand(rule['area'])
            return area[:1].upper() + area[1:] if rule.get('capitalize') else area
    return default


STRING = re.compile(r'"([^"\n]*)"|\'([^\'\n]*)\'|`([^`]*)`')


def scan_jsx(product, root):
    """className 안의 클래스 이름과 <Tag> 를 파일 경로로 정한 화면별로 센다. origins 의 classes·jsx 로 컴포넌트와 잇는다."""
    scan = product['scan']
    class_count = collections.defaultdict(collections.Counter)
    jsx_count = collections.defaultdict(collections.Counter)
    for path in walk(root, scan.get('exts', ['.jsx', '.js']), scan.get('skip', [])):
        src = read(path)
        area = area_by_rules(os.path.relpath(path, root).replace(os.sep, '/'), scan.get('areas', []), scan.get('defaultArea', '그 밖'))
        for line in src.split('\n'):
            if 'className' not in line and 'class=' not in line:
                continue
            for m in STRING.finditer(line):
                for word in re.split(r'[^\w-]+', next(g for g in m.groups() if g is not None)):
                    if word:
                        class_count[word][area] += 1
        for name in re.findall(r'<([A-Z]\w*)(?=[\s/>])', src):
            jsx_count[name][area] += 1
    result = {}
    for key, spec in origins['components'].items():
        if product['id'] not in spec:
            continue
        own = spec[product['id']]
        areas, names = collections.Counter(), []
        for cls in own.get('classes', []):
            areas.update(class_count.get(cls, {}))
            names.append('.' + cls)
        for name in own.get('jsx', []):
            areas.update(jsx_count.get(name, {}))
            names.append('<' + name + '>')
        result[key] = (names, areas)
    return result


def scan_html(product, root):
    """한 HTML 파일의 <style> 과 스크립트에서 선택자가 나오는 횟수를 센다. origins 의 selectors 가 선택자 → 화면을 정한다."""
    html = read(os.path.join(root, product['scan']['file']))
    start, end = html.index('<style>'), html.index('</style>')
    style, rest = html[start:end], html[:start] + html[end:]
    hint = re.compile(r'class|id=|\$\(|querySelector|getElementById|closest\(|matches\(')
    dom_lines = [line for line in rest.split('\n') if hint.search(line)]

    def count(selector):
        n = len(re.findall(re.escape(selector) + r'(?![\w-])', style))
        if re.fullmatch(r'[.#][\w-]+', selector):
            name = re.compile(r'(?<![\w-])' + re.escape(selector[1:]) + r'(?![\w-])')
            n += sum(len(name.findall(line)) for line in dom_lines)
        return n

    result = {}
    for key, spec in origins['components'].items():
        if product['id'] not in spec:
            continue
        areas = collections.Counter()
        for selector, area in spec[product['id']]['selectors'].items():
            areas[area] += count(selector)
        result[key] = (list(spec[product['id']]['selectors']), areas)
    return result


def scan_uses(product, root):
    """시스템을 직접 쓰는 코드: 정해 둔 파일에서 <Tag> 와 접두사 클래스를 센다. 화면은 그 줄을 감싼 함수 이름으로 정한다."""
    scan = product['scan']
    jsx, classes, prefix = scan.get('jsx', {}), scan.get('classes', {}), scan.get('classPrefix', '')
    fn_areas = scan.get('functionAreas', {})
    areas = collections.defaultdict(collections.Counter)
    names = collections.defaultdict(set)
    class_rx = re.compile(r'(?<![\w-])' + re.escape(prefix) + r'([a-z]+(?:-tip)?)(?![\w])')
    for name in scan['files']:
        path = os.path.join(root, name)
        if not os.path.exists(path):
            continue
        area = scan.get('defaultArea', '그 밖')
        for line in read(path).split('\n'):
            m = re.match(r'(?:export )?(?:function|const) (\w+)', line)
            if m:
                area = fn_areas.get(m.group(1), scan.get('defaultArea', '그 밖'))
            if line.lstrip().startswith('//') or line.startswith('import'):
                continue
            for tag in re.findall(r'<([A-Z]\w*)(?=[\s/>]|$)', line):
                if tag in jsx:
                    areas[jsx[tag]][area] += 1
                    names[jsx[tag]].add('<' + tag + '>')
            for cls in class_rx.findall(line):
                if cls in classes:
                    areas[classes[cls]][area] += 1
                    names[classes[cls]].add('.' + prefix + cls)
    return {key: (sorted(names[key]), areas[key]) for key in areas}


SCANNERS = {'jsx': scan_jsx, 'html': scan_html, 'uses': scan_uses,
            'plugin': lambda product, root: getattr(plugin, 'product_' + product['scan']['function'])(ctx, product, root)}
components = {key: {'tokens': used, 'tier': component_tier[key], 'origins': {}} for key, used in component_tokens.items()}
commits = {}
for product in config['products']:
    root = product_root(product)
    if not root or not os.path.exists(root):
        print(f'  건너뜀: {product["id"]} (경로 없음, --repo {product["id"]}=<경로> 로 주세요)')
        continue
    if 'repo' in product:
        commits[product['id']] = commit(repos[product.get('repoId', product['id'])])
    for key, (names, areas) in SCANNERS[product['scan']['type']](product, root).items():
        if key in components and (sum(areas.values()) or product['scan']['type'] != 'uses'):
            components[key]['origins'][product['id']] = {'names': names, 'total': sum(areas.values()), 'areas': dict(areas.most_common())}

# ── 기본 색 → 원래 값 ──
HEX = re.compile(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])')


def hex_counts(text):
    counter = collections.Counter()
    for h in HEX.findall(text):
        h = h.lower()
        counter['#' + (''.join(c * 2 for c in h) if len(h) == 3 else h)] += 1
    for m in re.findall(r'rgba?\([^)]*\)', text):
        counter[re.sub(r'\s+', '', m)] += 1
    return counter


color_counts = {}
for pid in config.get('colorSources', []):
    product = next(p for p in config['products'] if p['id'] == pid)
    root = product_root(product)
    if not root or not os.path.exists(root):
        continue
    scan = product['scan']
    if scan['type'] == 'html':
        text = read(os.path.join(root, scan['file']))
    else:
        text = '\n'.join(read(p) for p in walk(root, scan.get('colorExts', ['.css', '.jsx', '.js']), scan.get('skip', [])))
    color_counts[pid] = hex_counts(text)
colors = {name: [{'value': v, 'counts': {pid: c.get(v, 0) for pid, c in color_counts.items()}} for v in values]
          for name, values in origins.get('colors', {}).items()}

data = {
    'name': config['name'],
    'commits': commits,
    'tiers': [[t['id'], t['label']] for t in system['tiers']],
    'products': [{'id': p['id'], 'kind': p.get('kind', ''), 'path': p.get('path', '')} for p in config['products']],
    'tokens': tokens,
    'colors': colors,
    'scales': origins.get('scales', {}),
    'components': components,
}
out = at(config['data'])
with open(out, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
print(f'sourdough scan: {len(tokens)} tokens, {len(components)} components -> {os.path.relpath(out, project)}')
for key, entry in components.items():
    print(' ', key.ljust(14), entry['tier'].ljust(10), {pid: o['total'] for pid, o in entry['origins'].items()})
