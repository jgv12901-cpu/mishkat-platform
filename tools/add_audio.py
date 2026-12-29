import json

p = 'public/audio/lessons/index.json'
d = json.load(open(p))
new = ['g7-sci-matter', 'g8-ar-mafool', 'g9-eng-prepositions', 'g4-ar-hamza', 'g4-isl-arkan', 'g4-soc-regions']
for x in new:
    if x not in d:
        d.append(x)
d = sorted(set(d))
json.dump(d, open(p, 'w'), ensure_ascii=False)
print('manifest entries', len(d))
