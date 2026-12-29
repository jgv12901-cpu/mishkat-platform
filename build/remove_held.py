import json, io, os

ns = [134, 135, 137, 140]
live = json.load(open('/tmp/lib.json', encoding='utf-8')).get('books') or []
titles = {b['n']: b['title'] for b in live if b.get('n') in ns}

def q(x):
    return "'" + str(x).replace("'", "''") + "'"

sql = []
for n in ns:
    sql.append("DELETE FROM library_books WHERE n = %d;" % n)
    t = titles.get(n)
    if t:
        sql.append("DELETE FROM files WHERE id = %s;" % q('ws:' + t))
io.open('/workspace/mishkat/build/lib-remove-held.sql', 'w', encoding='utf-8').write('\n'.join(sql) + '\n')
print('sql:', len(sql), 'rows for', titles)

for n in ns:
    p = '/workspace/mishkat/public/texts/%d.json' % n
    if os.path.exists(p):
        os.remove(p)
        print('removed file', p)
