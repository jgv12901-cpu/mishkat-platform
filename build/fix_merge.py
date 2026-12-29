p = 'build/merge_ulum2.py'
s = open(p, encoding='utf-8').read()
old = '    end = s.index("\\n  ] },", tstart)'
new = '''    import re as _re
    m_end = _re.search(r"\\n  \\] \\},?", s[tstart:])
    end = tstart + m_end.start()'''
assert old in s, 'pattern missing'
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('ok')
