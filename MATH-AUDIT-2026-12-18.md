# Math audit 2026-12-18
Canonical Signature unchanged/frozen: 12x12=144 cells, 13 ones, 131 zeros. API synced to canonical.
Extraction definition (existing method in data/signature-bitstring.json): cell=1 if any real-signature stroke sample within 0.30 in of cell center; re-measured Document 1 coordinates from assets/logo.jpg; otherwise 0. Rows top-to-bottom, columns left-to-right, origin top-left. Dots/overlaps count once per cell; boundary handled by center-distance rule; rounding of displayed coordinates does not redefine canonical bitstring.
Identity distinctions: geometric Signature != binary representation != record ID != SHA-256 hash != identity-binding/activation claim (design claim). Signature=1, 0=0 is defined symbolic convention, not proven mathematical identity.
Coordinates: canonical serial in verify.html; review coordinates partly superseded by 2026-11-26 corrections on index.html, so do not use old S1/dot points as canonical. 12*56=672 px.
Record validation fields required going forward: permanent ID, definition, assumptions, output, method, precision, verification test, version history, provenance, last-verified.
Counting rule: always date + scope + state (live served / merged-pushed / package-only / historical registry / category subset). Category differences are not arithmetic errors.
