import json,hashlib,re
h=open("v2/index.html").read(); c=open("index.html").read()
arts=re.findall(r'<article class="post-article".*?</article>',c,re.S)
for a in arts: assert a.replace('src="assets/','src="../assets/') in h, "verbatim article missing"
assert h.count("THE MATH")>=2 and h.count("THE THEORY")>=2
assert "13 ones" in h and "Anonymous of Peace" in h
api=json.load(open("v2/api.json")); assert api["records"]==4
print("v2 tests PASS",len(arts))
for sec in ["overview","math","theory","measurement","generator","ai","system"]:
    assert f'id="panel-{sec}"' in h and f'data-panel="{sec}"' in h, sec
assert "jah-n-boundless" in h and "logo-mark" in h and "#ff5a5a" not in h
for p in ["v2/generator/index.html","v2/ai/index.html"]:
    g=open(p).read(); assert "jah-n-boundless" in g and "logo-mark" in g and "#math" in g and "#theory" in g
acc=open("v2/accessible.html").read(); assert "box-sizing" not in acc and "THE THEORY" in acc
print("sectioned redo tests PASS")
assert 'id="universal-seed"' in h and "universal seed" in h and "Exact math" in h and "Theory / interpretation" in h
print("universal seed tests PASS")
for sec in ["catalog","verify"]:
    assert f'id="panel-{sec}"' in h and f'data-panel="{sec}"' in h, sec
assert len(re.findall(r'cat-item" data-search',h))==36
assert len(re.findall(r'net-item" data-search',h))==39
assert "89ef179b704e5f3f9705c97855355bad659da8d245c35015732ac0c26a381a6d" in h
print("classic-all + 2.0 audit tests PASS missing=0")

# service-first clean 2.0 (2026-12-22)
assert "Data you can verify, generate from, and ask about" in h
for lbl in ["Read the Spec","Get the Information","Run the Generator","Ask the AI"]:
    assert lbl in h, lbl
for p,lbl in [("v2/spec/index.html","The exact specification"),("v2/information/index.html","in plain words")]:
    s=open(p).read(); assert lbl in s and "post1.jpg" in s and "Anonymous of Peace" in s, p
g=open("v2/generator/index.html").read(); assert "Turn the Signature into 32 data formats" in g
a=open("v2/ai/index.html").read(); assert "Ask about the Signature" in a
print("service-first tests PASS")
