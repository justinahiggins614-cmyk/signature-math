/* Signature Seed v1 + executable conversions. By Anonymous of Peace.
   Canonical source: data/signature-bitstring.json (144 bits, 13 ones, 131 zeros).
   Seed v1 definition (versioned, do not change in place):
     seedV1 = SHA256("Anonymous of Peace|signature-seed-v1|" + bitstring) as lowercase hex.
   Canonical test vector: seedV1(CANONICAL_BITSTRING) =
     48bfd280787c175063a72202de2f3d8a8c5812a36a2f05b71f1c4390fbc593a2
   Legacy derivations (FNV-1a pattern, SHA-256-truncate pattern) are kept only
   where labeled "legacy"; new runtime paths use seed v1. */
(function (root) {
  "use strict";
  var CANONICAL_BITSTRING = "000000000000000000000000000000000000000000000000000000011100001111011000001000100000010001000000000000000000000000000000000000000000000000000000";
  var SEED_PREFIX = "Anonymous of Peace|signature-seed-v1|";
  var STATUS = ["designed", "generated", "built", "executed", "tested", "verified", "deployed", "live-confirmed"];

  /* --- SHA-256 (pure JS, synchronous, same result in browser and Node) --- */
  var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
  function sha256Hex(str) {
    var bytes = unescape(encodeURIComponent(String(str))), l = bytes.length;
    var words = [], i;
    for (i = 0; i < l; i++) words[i >> 2] = (words[i >> 2] || 0) | (bytes.charCodeAt(i) << (24 - (i % 4) * 8));
    words[l >> 2] = (words[l >> 2] || 0) | (0x80 << (24 - (l % 4) * 8));
    var total = (((l + 9 + 63) >> 6) << 6);
    words[(total >> 2) - 1] = l * 8;
    var h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    for (var block = 0; block < total; block += 64) {
      var w = new Array(64), t;
      for (t = 0; t < 16; t++) w[t] = words[(block >> 2) + t] | 0;
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t-15],7) ^ rotr(w[t-15],18) ^ (w[t-15] >>> 3);
        var s1 = rotr(w[t-2],17) ^ rotr(w[t-2],19) ^ (w[t-2] >>> 10);
        w[t] = (w[t-16] + s0 + w[t-7] + s1) | 0;
      }
      var a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],hh=h[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e,6) ^ rotr(e,11) ^ rotr(e,25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (hh + S1 + ch + K[t] + w[t]) | 0;
        var S0 = rotr(a,2) ^ rotr(a,13) ^ rotr(a,22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        hh=g; g=f; f=e; e=(d+t1)|0; d=c; c=b; b=a; a=(t1+t2)|0;
      }
      h = [(h[0]+a)|0,(h[1]+b)|0,(h[2]+c)|0,(h[3]+d)|0,(h[4]+e)|0,(h[5]+f)|0,(h[6]+g)|0,(h[7]+hh)|0];
    }
    return h.map(function (x) { return ("0000000" + (x >>> 0).toString(16)).slice(-8); }).join("");
  }
  function seedV1(bitstring) { return sha256Hex(SEED_PREFIX + validBits(bitstring)); }
  /* Legacy only — labeled wherever shown. Not the seed. */
  function legacyFnvPattern(text, n) {
    var h = 2166136261, s = String(text || "Signature"), out = "", j;
    for (j = 0; j < s.length; j++) { h ^= s.charCodeAt(j); h = Math.imul(h, 16777619); }
    for (j = 0; j < (n || 48); j++) { h = Math.imul(h ^ (h >>> 13), 16777619); out += ((h >>> 31) & 1); }
    return out;
  }
  function legacyShaTruncatePattern(text, n) {
    var out = "", i = 0;
    while (out.length < (n || 144)) {
      out += sha256Hex(String(text) + (i ? "#" + (i + 1) : "")).split("").map(function (c) {
        return parseInt(c, 16).toString(2).padStart(4, "0");
      }).join(""); i++;
    }
    return out.slice(0, n || 144);
  }
  /* Pattern derived from seed v1 (current runtime path), labeled generated. */
  function patternFromSeed(bitstring, label, n) {
    var base = seedV1(bitstring), out = "", i = 0;
    while (out.length < (n || 144)) {
      out += sha256Hex(base + "|pattern|" + String(label || "") + "|" + i).split("").map(function (c) {
        return parseInt(c, 16).toString(2).padStart(4, "0");
      }).join(""); i++;
    }
    return out.slice(0, n || 144);
  }

  function validBits(bits) {
    var b = String(bits == null ? CANONICAL_BITSTRING : bits).replace(/\s+/g, "");
    if (!/^[01]+$/.test(b)) throw new Error("bitstring must be 0/1 characters only");
    return b;
  }
  function bytesOf(bits) {
    var b = validBits(bits), pad = (8 - (b.length % 8)) % 8, p = b + "0".repeat(pad), out = [];
    for (var i = 0; i < p.length; i += 8) out.push(parseInt(p.slice(i, i + 8), 2));
    return out;
  }
  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function base64EncodeBytes(bytes) {
    var out = "";
    for (var i = 0; i < bytes.length; i += 3) {
      var a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
      out += B64[a >> 2] + B64[((a & 3) << 4) | ((b || 0) >> 4)] +
        (b === undefined ? "=" : B64[((b & 15) << 2) | ((c || 0) >> 6)]) +
        (c === undefined ? "=" : B64[c & 63]);
    }
    return out;
  }
  function base64DecodeToBits(text) {
    var clean = String(text).replace(/=+$/, ""), bits = "";
    for (var i = 0; i < clean.length; i++) {
      var v = B64.indexOf(clean[i]); if (v < 0) throw new Error("invalid Base64 character");
      bits += v.toString(2).padStart(6, "0");
    }
    return bits.slice(0, Math.floor(bits.length / 8) * 8);
  }
  function rowsOf(bits) { var r = []; for (var i = 0; i < bits.length; i += 12) r.push(bits.slice(i, i + 12)); return r; }
  function onesCoords(bits) {
    var out = [];
    for (var i = 0; i < bits.length; i++) if (bits[i] === "1") out.push([Math.floor(i / 12) + 1, (i % 12) + 1]);
    return out;
  }
  var MORSE = {A:".-",B:"-...",C:"-.-.",D:"-..",E:".",F:"..-.",G:"--.",H:"....",I:"..",J:".---",K:"-.-",L:".-..",M:"--",N:"-.",O:"---",P:".--.",Q:"--.-",R:".-.",S:"...",T:"-",U:"..-",V:"...-",W:".--",X:"-..-",Y:"-.--",Z:"--..","0":"-----","1":".----","2":"..---","3":"...--","4":"....-","5":".....","6":"-....","7":"--...","8":"---..","9":"----.","-":"-....-"};
  function morseOf(text) {
    return String(text).toUpperCase().split("").map(function (c) { return MORSE[c] || ""; }).filter(Boolean).join(" ");
  }
  function ternaryOf(bits) {
    /* Demonstration classification from bits alone: 1=stroke, 0=null,
       2=dense crossing candidate (a 1 with >=2 orthogonal 1-neighbors). */
    return bits.split("").map(function (b, i) {
      if (b === "0") return "0";
      var n = 0, r = Math.floor(i / 12), c = i % 12;
      [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(function (p) {
        if (p[0] >= 0 && p[0] < 12 && p[1] >= 0 && p[1] < 12 && bits[p[0] * 12 + p[1]] === "1") n++;
      });
      return n >= 2 ? "2" : "1";
    }).join("");
  }
  function grayOf(bits) {
    var v = BigInt("0b" + bits), g = v ^ (v >> 1n);
    return g.toString(2).padStart(bits.length, "0");
  }
  function grayDecode(gray) {
    var out = "", acc = 0;
    for (var i = 0; i < gray.length; i++) { acc ^= (gray[i] === "1" ? 1 : 0); out += acc; }
    return out;
  }
  /* Single palette source of truth: data/palette.json (record example palette, audit E2 fix 2026-12-28). This literal mirrors it; tests assert equality. */
  var PALETTE = ["#FF0000", "#FF8000", "#FFFF00", "#5B2FD6", "#FF7BAC"];

  /* E1 fix: hollow ring, not solid block. A 3x3 zone cannot show a real
     7x7 QR finder (outer ring + white ring + 3x3 core). Overlay is lossy. */
  function qrStyleMatrix(bits) {
    var grid = rowsOf(validBits(bits)).map(function (r) { return r.split(""); });
    [[0,0],[0,9],[9,0]].forEach(function (o) {
      for (var y = 0; y < 3; y++) for (var x = 0; x < 3; x++)
        grid[o[0] + y][o[1] + x] = (x === 1 && y === 1) ? "0" : "1";
    });
    return grid;
  }
  function decodeQrStyleMatrix(grid) {
    var out = grid.map(function (r) { return r.slice(); });
    [[0,0],[0,9],[9,0]].forEach(function (o) {
      for (var y = 0; y < 3; y++) for (var x = 0; x < 3; x++) out[o[0] + y][o[1] + x] = "?";
    });
    return out.map(function (r) { return r.join(""); }).join("");
  }
  /* E4: record-v1 (mathdata prose) vs encoder-v1 (this file) mappings differ
     for these names; both are versioned, neither silently renamed.
     Full table: data/mapping-versions.json */
  var MAPPING_VERSIONS = {
    "BCD (Binary-Coded Decimal)": "encoder-v1: decimal-value digits; record-v1: measurement digits. No decimal point/sign either way (lossy label).",
    "Color Hex (#RRGGBB)": "encoder-v1: RGB byte triplets + documented example palette; record-v1: stroke palette assignment.",
    "Floating-Point (IEEE 754)": "encoder-v1: byte chunks as float32; record-v1: measurement 1.37 as float32 (decodes to 1.3700000047683716).",
    "IPv4 Address Form": "encoder-v1: all 18 bytes as 4 addresses + 2 trailing bytes; record-v1: first 32 bits. Demonstration only, not routable.",
    "MIDI Note Map": "encoder-v1: lit-cell row to pitch; record-v1: dot-y formula round(48+(9.80-y)/5.80*24).",
    "Geometric Coordinate Sets": "encoder-v1: lit cells; record-v1: Document-1 coordinates.",
    "Ternary (Base-3)": "encoder-v1: >=2-neighbour dense-candidate demo (counts labeled); record-v1: crossing cells (set enumerated in data/mapping-versions.json).",
    "Unicode (UTF-8)": "encoder-v1: UTF-8 bytes of seed-v1 input; record-v1: label text bytes.",
    "ASCII-Morse-Binary Chain": "encoder-v1: SIGNATURE-ONE; record-v1: JAH. Separator-dropped stage is lossy, not reversible.",
    "Pixel-to-Color-Hex Mosaic": "encoder-v1: palette cycling by lit-cell order; record-v1: stroke lookup. Example palette, not measured color."
  };
  var ENCODERS = {
    "ASCII Text": function (bits) {
      var codes = [];
      for (var i = 0; i < bits.length; i += 7) codes.push(parseInt(bits.slice(i, i + 7).padEnd(7, "0"), 2));
      return "LOSSY without original length (144=20x7+4, pad + control codes): 7-bit groups -> ASCII codes: " + codes.join(" ") + "\nprintable rendering (· = non-printing): " +
        codes.map(function (c) { return c >= 32 && c < 127 ? String.fromCharCode(c) : "·"; }).join("");
    },
    "Audio Waveform (PCM)": function (bits) {
      var s = bits.split("").map(function (b) { return b === "1" ? 16000 : -16000; });
      return "144 samples @8000Hz 16-bit PCM (1=+16000, 0=-16000), 18ms ping:\n" + s.join(",") +
        "\npeak=16000 RMS=" + Math.round(Math.sqrt(s.reduce(function (a, v) { return a + v * v; }, 0) / s.length));
    },
    "Barcode (Linear)": function (bits) {
      return "demonstration mapping (not a registered symbology), 1=wide ▮, 0=narrow ▯, one strip per grid row:\n" +
        rowsOf(bits).map(function (r) { return r.split("").map(function (b) { return b === "1" ? "▮" : "▯"; }).join(""); }).join("\n");
    },
    "Base64": function (bits) {
      var bytes = bytesOf(bits);
      return "packed " + bits.length + " bits -> " + bytes.length + " bytes -> Base64 (" +
        base64EncodeBytes(bytes).length + " chars): " + base64EncodeBytes(bytes);
    },
    "BCD (Binary-Coded Decimal)": function (bits) {
      var dec = BigInt("0b" + bits).toString();
      return "decimal value digits, one 4-bit nibble each (no decimal point/sign carried — lossy label):\n" + dec.split("").map(function (d) {
        return d + "=" + Number(d).toString(2).padStart(4, "0");
      }).join(" ");
    },
    "Binary (Base-2)": function (bits) {
      return bits.length + " bits, " + (bits.match(/1/g) || []).length + " ones, rows:\n" + rowsOf(bits).join("\n");
    },
    "Color Hex (#RRGGBB)": function (bits) {
      var bytes = bytesOf(bits), colors = [];
      for (var i = 0; i + 2 < bytes.length; i += 3)
        colors.push("#" + bytes.slice(i, i + 3).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("").toUpperCase());
      return "packed bytes grouped as RGB triplets -> " + colors.length + " colors: " + colors.join(" ") +
        "\ndocumented stroke palette: " + PALETTE.join(" ");
    },
    "DNA-Style Quaternary": function (bits) {
      var map = {"00":"A","01":"C","10":"G","11":"T"}, out = "";
      for (var i = 0; i + 1 < bits.length; i += 2) out += map[bits.slice(i, i + 2)];
      return out.length + " bases (00=A 01=C 10=G 11=T): " + out;
    },
    "Decimal (Base-10)": function (bits) { return "exact integer value: " + BigInt("0b" + bits).toString(); },
    "Floating-Point (IEEE 754)": function (bits) {
      var bytes = bytesOf(bits), out = [], buf = new DataView(new ArrayBuffer(4));
      for (var i = 0; i + 3 < bytes.length; i += 4) {
        bytes.slice(i, i + 4).forEach(function (b, j) { buf.setUint8(j, b); });
        out.push("bits " + bytes.slice(i, i + 4).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("") +
          " -> float32 " + buf.getFloat32(0));
      }
      var ones = (bits.match(/1/g) || []).length;
      buf.setFloat32(0, ones / bits.length);
      out.push("ones ratio " + ones + "/" + bits.length + " = " + (ones / bits.length) +
        " as float32 bits " + buf.getUint32(0).toString(16).padStart(8, "0"));
      return out.join("\n");
    },
    "Geometric Coordinate Sets": function (bits) {
      var cs = onesCoords(bits);
      var cr = cs.reduce(function (a, c) { return a + c[0]; }, 0) / cs.length;
      var cc = cs.reduce(function (a, c) { return a + c[1]; }, 0) / cs.length;
      return "lit cells (row,column) 1-based on 12x12 grid: " +
        cs.map(function (c) { return "(" + c[0] + "," + c[1] + ")"; }).join(" ") +
        "\ncentroid cell (" + cr.toFixed(2) + "," + cc.toFixed(2) + "), count " + cs.length;
    },
    "Gray Code": function (bits) { return "g = b XOR (b>>1):\n" + rowsOf(grayOf(bits)).join("\n"); },
    "Hash Digest (SHA-256)": function (bits) {
      return "SHA-256(bitstring) = " + sha256Hex(bits) + "\nSignature Seed v1 = " + seedV1(bits);
    },
    "Hexadecimal (Base-16)": function (bits) {
      var hex = BigInt("0b" + bits).toString(16).padStart(Math.ceil(bits.length / 4), "0");
      return bits.length + " bits -> " + hex.length + " hex chars: " + hex;
    },
    "IPv4 Address Form": function (bits) {
      var bytes = bytesOf(bits), addrs = [];
      for (var i = 0; i + 3 < bytes.length; i += 4) addrs.push(bytes.slice(i, i + 4).join("."));
      return "demonstration address form only (not routable): " + addrs.join("  ") +
        (bytes.length % 4 ? "  (+" + (bytes.length % 4) + " trailing bytes)" : "");
    },
    "IPv6 Address Form": function (bits) {
      var first = bits.slice(0, 128).padEnd(128, "0"), groups = [];
      for (var i = 0; i < 128; i += 16) groups.push(parseInt(first.slice(i, i + 16), 2).toString(16));
      return "demonstration address form only, TRUNCATED to first 128 of 144 bits (16 bits remain, shown below): " + groups.join(":") +
        "\nremaining " + Math.max(0, bits.length - 128) + " bits: " + bits.slice(128);
    },
    "MIDI Note Map": function (bits) {
      var names = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
      return "demonstration map, lit cell row -> pitch (top row=72 down), column -> step:\n" +
        onesCoords(bits).map(function (c) {
          var note = 72 - (c[0] - 1) * 2;
          return "step " + c[1] + " note " + note + " (" + names[note % 12] + (Math.floor(note / 12) - 1) + ")";
        }).join("; ");
    },
    "Morse Code": function (bits) {
      return "bits as symbols (1=dah -, 0=dit .), one line per grid row:\n" +
        rowsOf(bits).map(function (r) { return r.split("").map(function (b) { return b === "1" ? "-" : "."; }).join(""); }).join("\n") +
        "\nlabel SIGNATURE-ONE: " + morseOf("SIGNATURE-ONE");
    },
    "Octal (Base-8)": function (bits) {
      var oct = BigInt("0b" + bits).toString(8).padStart(Math.ceil(bits.length / 3), "0");
      return bits.length + " bits -> " + oct.length + " octal digits: " + oct;
    },
    "Pixel Grid (Raster)": function (bits) {
      return "12x12 monochrome raster (█=ink, ░=blank):\n" +
        rowsOf(bits).map(function (r) { return r.replace(/1/g, "█").replace(/0/g, "░"); }).join("\n");
    },
    "QR-Style Matrix Pattern": function (bits) {
      var grid = qrStyleMatrix(bits);
      return "demonstration matrix (not a scannable QR code), hollow-ring corner anchors (111/101/111) overlaid; LOSSY: 27 corner cells overwritten, original corner bits unrecoverable from this matrix (decoder marks them ?):\n" +
        grid.map(function (r) { return r.join("").replace(/1/g, "██").replace(/0/g, "  "); }).join("\n");
    },
    "Run-Length Encoding (RLE)": function (bits) {
      var runs = [], cur = bits[0], n = 1;
      for (var i = 1; i < bits.length; i++) { if (bits[i] === cur) n++; else { runs.push(cur + "x" + n); cur = bits[i]; n = 1; } }
      runs.push(cur + "x" + n);
      return runs.length + " runs: " + runs.join(" ");
    },
    "Ternary (Base-3)": function (bits) {
      var t = ternaryOf(bits);
      return "demonstration classification (0=null, 1=stroke, 2=dense crossing candidate), rows:\n" + rowsOf(t).join("\n") +
        "\ncounts 0=" + (t.match(/0/g) || []).length + " 1=" + (t.match(/1/g) || []).length + " 2=" + (t.match(/2/g) || []).length +
        "\ndense-candidate (2) cells 1-based: " + t.split("").map(function (c, i) { return c === "2" ? "(" + (Math.floor(i / 12) + 1) + "," + ((i % 12) + 1) + ")" : ""; }).filter(Boolean).join(" ");
    },
    "Unicode (UTF-8)": function (bits) {
      var label = SEED_PREFIX + bits, enc = unescape(encodeURIComponent(label)), hex = [];
      for (var i = 0; i < enc.length; i++) hex.push(enc.charCodeAt(i).toString(16).padStart(2, "0"));
      return "UTF-8 bytes of seed-v1 input string (" + enc.length + " bytes): " + hex.join(" ");
    },
    "ASCII-Morse-Binary Chain": function (bits) {
      var text = "SIGNATURE-ONE", m = morseOf(text);
      return "text " + text + "\nASCII codes: " + text.split("").map(function (c) { return c.charCodeAt(0); }).join(" ") +
        "\nMorse: " + m + "\nMorse as bits (dah=1, dit=0; separators dropped = LOSSY, not reversible): " + m.replace(/-/g, "1").replace(/\./g, "0") +
        "\nseed v1 of input: " + seedV1(bits);
    },
    "Binary-Hex Bridge": function (bits) {
      var nib = [];
      for (var i = 0; i < bits.length; i += 4) nib.push(bits.slice(i, i + 4) + "=" + parseInt(bits.slice(i, i + 4), 2).toString(16));
      return "nibbles -> hex digits:\n" + nib.join(" ") + "\nhex token: " +
        BigInt("0b" + bits).toString(16).padStart(Math.ceil(bits.length / 4), "0");
    },
    "Coordinate-to-Pixel Raster": function (bits) {
      var cs = onesCoords(bits), grid = [];
      for (var r = 0; r < 12; r++) grid.push(new Array(12).fill("░"));
      cs.forEach(function (c) { grid[c[0] - 1][c[1] - 1] = "█"; });
      return "coordinates " + cs.map(function (c) { return "(" + c[0] + "," + c[1] + ")"; }).join(" ") +
        "\nrasterized:\n" + grid.map(function (r) { return r.join(""); }).join("\n");
    },
    "DNA-to-Base64 Capsule": function (bits) {
      var dna = ENCODERS["DNA-Style Quaternary"](bits).split(": ")[1];
      var bytes = dna.split("").map(function (c) { return c.charCodeAt(0); });
      return "DNA " + dna + "\nASCII bytes of DNA, Base64 capsule: " + base64EncodeBytes(bytes);
    },
    "Gray-to-Binary Round-Trip": function (bits) {
      var g = grayOf(bits), back = grayDecode(g);
      return "gray:\n" + rowsOf(g).join("\n") + "\ndecoded back identical to input: " + (back === bits);
    },
    "Morse-to-Barcode Chain": function (bits) {
      var m = morseOf("SIGNATURE");
      return "SIGNATURE Morse: " + m + "\nbars (dah=wide ▮, dit=narrow ▯): " +
        m.replace(/-/g, "▮").replace(/\./g, "▯") + "\nseed v1 of input: " + seedV1(bits);
    },
    "Pixel-to-Color-Hex Mosaic": function (bits) {
      var cs = onesCoords(bits);
      return "lit pixels painted from documented palette " + PALETTE.join(" ") + ":\n" +
        cs.map(function (c, i) { return "(" + c[0] + "," + c[1] + ")=" + PALETTE[i % PALETTE.length]; }).join(" ") +
        "\nmosaic rows (·=blank, digit=palette index):\n" +
        rowsOf(bits).map(function (r, ri) {
          return r.split("").map(function (b, ci) {
            if (b === "0") return "·";
            var idx = cs.findIndex(function (c) { return c[0] === ri + 1 && c[1] === ci + 1; });
            return String(idx % PALETTE.length);
          }).join("");
        }).join("\n");
    },
    "Ternary-to-Octal Packing": function (bits) {
      var t = ternaryOf(bits), out = [];
      for (var i = 0; i < t.length; i += 3) {
        var g = t.slice(i, i + 3), v = parseInt(g, 3);
        out.push(g + "=" + v + "->oct" + v.toString(8));
      }
      return "trit triples -> decimal -> octal:\n" + out.join(" ");
    }
  };
  var CONVERSION_NAMES = Object.keys(ENCODERS);
  function convert(name, bits) {
    if (!ENCODERS[name]) throw new Error("unknown conversion: " + name);
    return ENCODERS[name](validBits(bits));
  }
  function convertAll(bits) {
    var b = validBits(bits), out = {};
    CONVERSION_NAMES.forEach(function (n) { out[n] = ENCODERS[n](b); });
    return out;
  }

  function scrubSecrets(text) {
    return String(text == null ? "" : text)
      .replace(/\b(sk-[A-Za-z0-9_-]{8,}|gh[pousr]_[A-Za-z0-9]{8,}|AKIA[0-9A-Z]{12,})\b/g, "[redacted-secret]")
      .replace(/\b(password|passwd|api[_-]?key|secret|token)\s*[:=]\s*\S+/gi, "$1=[redacted]");
  }

  /* Executable generator interface: generate(input, seed, options)
     -> { artifact, tests, status }. input: bitstring or {bitstring}.
     seed: label text for pattern derivation (seed v1 is always computed
     from the bitstring). options: {conversion, depth} depth<=3 recursive,
     every recursive level labeled generated. */
  function generate(input, seed, options) {
    options = options || {};
    var bits = validBits(typeof input === "string" ? input : (input && input.bitstring));
    var seedHex = seedV1(bits);
    var name = options.conversion || "Hexadecimal (Base-16)";
    var artifact = {
      kind: "signature-generated-artifact", label: "generated",
      inputBitstring: bits, ones: (bits.match(/1/g) || []).length,
      seedVersion: "v1", seed: seedHex, seedLabel: scrubSecrets(seed || ""),
      conversion: name, output: convert(name, bits),
      pattern144: patternFromSeed(bits, seed || "", 144)
    };
    var depth = Math.min(3, Math.max(0, options.depth | 0));
    if (depth > 0) {
      artifact.children = [generate(artifact.pattern144, (seed || "") + "/r1",
        { conversion: name, depth: depth - 1 }).artifact];
      artifact.children[0].label = "generated-recursive-depth-" + depth;
    }
    var tests = runSelfTests(bits);
    return { artifact: artifact, tests: tests,
      status: tests.every(function (t) { return t.pass; }) ? "tested" : "executed" };
  }
  function runSelfTests(bits) {
    var b = validBits(bits), out = [];
    function check(name, pass) { out.push({ name: name, pass: !!pass }); }
    check("seed-v1-vector", b !== CANONICAL_BITSTRING ||
      seedV1(b) === "48bfd280787c175063a72202de2f3d8a8c5812a36a2f05b71f1c4390fbc593a2");
    var packed = base64EncodeBytes(bytesOf(b));
    check("base64-packed-roundtrip", base64DecodeToBits(packed).slice(0, b.length) === b);
    check("base64-packed-length", b.length !== 144 || packed.length === 24);
    check("gray-roundtrip", grayDecode(grayOf(b)) === b);
    check("hex-roundtrip", BigInt("0x" + BigInt("0b" + b).toString(16)).toString(2).padStart(b.length, "0") === b);
    var all = convertAll(b), vals = CONVERSION_NAMES.map(function (n) { return all[n]; });
    check("32-encoders-distinct", CONVERSION_NAMES.length === 32 && new Set(vals).size === 32);
    return out;
  }

  /* AI intent rules — checked BEFORE keyword overlap so specific intents
     (hex conversion, legal meaning, identity proof) cannot be stolen by
     generic keyword matches like Color Hex. Returns null on no intent. */
  function answerIntent(question, bits) {
    var q = " " + String(question || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ") + " ";
    var b = validBits(bits);
    if (/\b(hex|hexadecimal)\b/.test(q) && !/\b(color|colour|mosaic|palette|swatch|rgb)\b/.test(q)) {
      return "Hexadecimal (Base-16) conversion of the Signature bitstring: " +
        BigInt("0b" + b).toString(16).padStart(Math.ceil(b.length / 4), "0") +
        " (" + b.length + " bits -> " + Math.ceil(b.length / 4) + " hex characters). " +
        "That is the binary hexadecimal form — not Color Hex (#RRGGBB), which is the separate color record. " +
        "Run it in the Generator: https://justinahiggins614-cmyk.github.io/signature-math/v2/generator/";
    }
    if (/\b(legal signature|legally|legal meaning|what is a signature|sign a|binding)\b/.test(q) &&
        /\b(signature|sign|signing)\b/.test(q)) {
      return "General information, not legal advice: a legal signature is a mark, name, or symbol a person adopts with the intent to sign or authenticate a document. " +
        "It does not have to be cursive handwriting — typed names, marks, and electronic signatures can count where the applicable law and the parties accept them, and the key questions are intent, attribution, and the record it is attached to. " +
        "The Signature in this system is a measured mark (12x12 grid, 144 bits, 13 ones) with exact verification of the mark itself; whether any use of it is legally effective depends on the document, jurisdiction, and circumstances, which is a question for a licensed attorney.";
    }
    if (/\b(prove|proof|verify|identity|identify|who i am|authentication|authorship|ownership)\b/.test(q) &&
        /\b(signature|mark|bitstring|seed)\b/.test(q)) {
      return "No — a signature by itself does not prove identity. An exact match here proves the same measured mark: the same 144-bit string (13 ones, 131 zeros) and the same Signature Seed v1, " + seedV1(b) + ". " +
        "It does not by itself prove who made the mark, when, or with what intent; identity needs surrounding evidence and a trusted process (witnessing, account control, ID checks, chain of custody). " +
        "Deterministic verification of the mark is exact; identity is a separate question.";
    }
    if (/\b(seed|seed v1|signature seed)\b/.test(q)) {
      return "Signature Seed v1 = SHA-256 of \"Anonymous of Peace|signature-seed-v1|\" + the 144-bit canonical bitstring = " +
        seedV1(CANONICAL_BITSTRING) + ". One versioned definition used by Signature 2.0, the Generator, and this AI; older FNV and SHA-truncate patterns are labeled legacy.";
    }
    if (/\b(broad|24x24|24 x 24)\b/.test(q)) {
      return "Signature Broad is the 24x24 companion (576 bits, 46 ones, mean ink coverage > 0.02 across two audited signings); canon 12x12 and Seed v1 are unchanged. Full record with frame, threshold curve, per-image coverage and both hashes: https://justinahiggins614-cmyk.github.io/signature-math/broad/broad-record.json — page: https://justinahiggins614-cmyk.github.io/signature-math/v2/broad/";
    }
    if (/\b(universal|base32|base58|crockford|braille|cbor|wav|midi file|download)\b/.test(q)) {
      return "Universal encodings compute the canon live, each labeled lossless/lossy/demo with round-trip tests: Base32, Crockford, Base58, percent, CRC-32, Adler-32, FNV-1a (non-cryptographic), Hamming(7,4), Manchester, NRZI, Braille, CBOR/MessagePack/DER/Protobuf, UUIDv5-style and ULID-shaped (style/shape only), PBM/SVG/G-code/STL demos, downloadable WAV and MIDI. https://justinahiggins614-cmyk.github.io/signature-math/v2/universal/ Queued, not claimed built: SHA-3/BLAKE, Reed-Solomon, real scannable QR/DataMatrix.";
    }
    if (/\b(qr|scannable|barcode)\b/.test(q)) {
      return "The QR-style matrix is a demonstration, NOT a scannable QR code: hollow-ring anchors (111/101/111) overwrite 27 corner cells, so it is lossy and the decoder marks those cells unknown. A real scannable QR/DataMatrix payload is queued, not claimed built. Run the demo in the Generator: https://justinahiggins614-cmyk.github.io/signature-math/v2/generator/";
    }
    if (/\b(palette|colou?rs?)\b/.test(q)) {
      return "Single palette source of truth: data/palette.json = #FF0000 #FF8000 #FFFF00 #5B2FD6 #FF7BAC (the record example palette; example, not measured color). The encoder mirrors it and tests assert equality. Color Hex encoder-v1 groups packed bytes as RGB triplets; record-v1 assigns stroke colors — versioned in data/mapping-versions.json.";
    }
    if (/\b(gray|grey)\b/.test(q)) {
      return "Gray code: g = b XOR (b>>1) over the whole 144-bit integer, and it round-trips exactly. Successive integer values differ by one bit; adjacent grid positions do NOT (that earlier sentence was corrected 2026-12-28).";
    }
    if (/\b(collision|birthday|unique|uniqueness|sparse)\b/.test(q)) {
      return "Collision bounds: uniform random 144-bit patterns reach 50% birthday collision near 5.6e21 patterns, but measured marks are sparse — exactly-13-ones patterns number C(144,13)=2^59.87, so the sparse birthday bound is ~1.2e9 patterns, and real signings are correlated, smaller still. Never quote the uniform bound as the identity-collision bound. Identity Lab: https://justinahiggins614-cmyk.github.io/signature-math/v2/identity/";
    }
    if (/\b(hamming|matching|match threshold|false accept)\b/.test(q)) {
      return "Hamming neighbours of canon: 144 at distance 1, 10,296 at distance 2, 487,344 at distance 3 — near-duplicate space is dense. No match threshold or false-accept/false-reject rates exist yet, so no matching claim is made; that protocol plus a consented multi-signing dataset is queued.";
    }
    if (/\b(conscious\w*|aware\w*|sentient|alive)\b/.test(q)) {
      return "No claim of consciousness or self-awareness is made. Signature Math — deterministic, proven by executed tests. It either works or it doesn't. Test it.";
    }
    if (/\b(who made|author|anonymous of peace|jah)\b/.test(q)) {
      return "Works are by Anonymous of Peace. JAH is the donation pen name; the Signature is the name and mark of its maker, Justin Addam Higgins (JAH).";
    }
    if (/\b(provenance|manifest|receipt|archive|fixity|dedupe)\b/.test(q)) {
      return "Provenance: seed + manifest hash identify and verify a manifest; they do not contain it. Signed provenance needs an external key signature and timestamp — identity comes from key/custody, not the pattern. Receipt for this audit: https://justinahiggins614-cmyk.github.io/signature-math/data/provenance-2026-12-28.json";
    }
    if (/\b(offline|install|app|pwa)\b/.test(q)) {
      return "Each Signature page is an installable phone app (manifest + service worker, offline cache after first load): classic, 2.0, Broad, Identity, Universal, AI. Use the Install button where shown, or your browser's Add to Home Screen.";
    }
    if (/\b(ternary|crossing)\b/.test(q)) {
      return "Ternary encoder-v1 is a demonstration classification (0=null, 1=stroke, 2=dense candidate with >=2 neighbours): counts 131/6/7, dense cells (5,8) (5,9) (6,3) (6,4) (6,5) (6,8) (6,9). Record-v1 means crossing cells — versioned in data/mapping-versions.json.";
    }
    if (/\b(float|1 37|ieee)\b/.test(q)) {
      return "Float32 nearest 1.37 is 1.3700000047683716 (bits 0x3FAF5C29); a decoder returns that exact float32 value, not 1.37 exactly.";
    }
    if (/\b(help|hello|hi|what can you do|links|sitemap|api)\b/.test(q)) {
      return "I answer from the Signature records: Math (12x12, 144 bits, 13 ones), Theory, 32 conversions, Seed v1, Broad 24x24, Identity Lab limits, Universal encodings. Pages: https://justinahiggins614-cmyk.github.io/signature-math/v2/ Broad https://justinahiggins614-cmyk.github.io/signature-math/v2/broad/ Identity https://justinahiggins614-cmyk.github.io/signature-math/v2/identity/ Universal https://justinahiggins614-cmyk.github.io/signature-math/v2/universal/ Machine index: https://justinahiggins614-cmyk.github.io/signature-math/api.json";
    }
    return null;
  }
  var UNMATCHED = "That is not in my database, so I will not invent an answer. " +
    "I can answer from the Signature records: the Math (12x12 grid, 144 bits, 13 ones, 131 zeros), the Theory (Geometry-One, Allowance Algorithm), " +
    "the 32 conversions, Signature Seed v1, and image measurement. Try the Generator https://justinahiggins614-cmyk.github.io/signature-math/v2/generator/ " +
    "or Signature 2.0 https://justinahiggins614-cmyk.github.io/signature-math/v2/ .";

  var api = {
    CANONICAL_BITSTRING: CANONICAL_BITSTRING, SEED_PREFIX: SEED_PREFIX, STATUS: STATUS,
    sha256Hex: sha256Hex, seedV1: seedV1, validBits: validBits, bytesOf: bytesOf,
    base64EncodeBytes: base64EncodeBytes, base64DecodeToBits: base64DecodeToBits,
    legacyFnvPattern: legacyFnvPattern, legacyShaTruncatePattern: legacyShaTruncatePattern,
    patternFromSeed: patternFromSeed, CONVERSION_NAMES: CONVERSION_NAMES,
    convert: convert, convertAll: convertAll, generate: generate,
    runSelfTests: runSelfTests, answerIntent: answerIntent, UNMATCHED: UNMATCHED,
    scrubSecrets: scrubSecrets, PALETTE: PALETTE, MAPPING_VERSIONS: MAPPING_VERSIONS,
    qrStyleMatrix: qrStyleMatrix, decodeQrStyleMatrix: decodeQrStyleMatrix
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SignatureSeed = api;
})(typeof window !== "undefined" ? window : globalThis);
