import json,hashlib,re
h=open("v2/index.html").read(); c=open("index.html").read()
arts=re.findall(r'<article class="post-article".*?</article>',c,re.S)
for a in arts: assert a.replace('src="assets/','src="../assets/') in h, "verbatim article missing"
assert h.count("THE MATH")>=2 and h.count("THE THEORY")>=2
assert "13 ones" in h and "Anonymous of Peace" in h
api=json.load(open("v2/api.json")); assert api["records"]==4
print("v2 tests PASS",len(arts))
