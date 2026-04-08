# 绠€鍘嗗伐鍧?2.0 鈥?鍏ㄩ潰鍗囩骇瀹炴柦璁″垝

## TL;DR

> **Quick Summary**: 灏嗙幇鏈夊崟椤电畝鍘嗗伐鍧婂崌绾т负瀹屾暣鐨?AI 椹卞姩绠€鍘嗗钩鍙帮紝鍖呭惈涓夊ぇ鏍稿績鍔熻兘锛圓I 绠€鍘嗙敓鎴愩€丄I 绠€鍘嗕紭鍖栥€丄I 绠€鍘嗚瘖鏂級銆佸弻妯″紡绯荤粺锛堝崗浣?鑷┚锛夈€佸妯℃澘绯荤粺銆佷簲缁村害璇勫垎寮曟搸銆佸彲瑙嗗寲璇婃柇鎶ュ憡锛屼互鍙?Phase 4 鐨勫璇█/琛屼笟瀹氬埗/鐗堟湰绠＄悊绛夐珮绾у姛鑳姐€?
>
> **Deliverables**:
> - 涓夐€変竴鍗＄墖寮忓叆鍙ｉ〉
> - AI 绠€鍘嗙敓鎴愶細妯℃澘閫夋嫨 鈫?瀵硅瘽寮忎俊鎭敹闆?鈫?瀹炴椂娓叉煋 鈫?STAR/XYZ 鑷姩閲嶅啓
> - AI 绠€鍘嗕紭鍖栵細涓婁紶瑙ｆ瀽 鈫?浜旂淮搴﹁瘎鍒嗘姤鍛?鈫?閫愭潯浼樺寲浜や簰
> - AI 绠€鍘嗚瘖鏂細绠€鍘?JD 鑱斿悎鍒嗘瀽 鈫?闆疯揪鍥?鎶€鑳界煩闃?缁忓巻瀵圭収 鈫?璇婃柇鎶ュ憡瀵煎嚭
> - 鍗忎綔/鑷┚鍙屾ā寮忕郴缁?+ 鏅鸿兘鎺ㄨ崘鍒囨崲
> - 澶氳瑷€鏀寔銆佽涓氬畾鍒舵ā鏉裤€佺畝鍘嗙増鏈鐞嗐€佹暟鎹垎鏋愪华琛ㄧ洏
>
> **Estimated Effort**: XL锛? 涓?Phase锛?5+ 浠诲姟锛?
> **Parallel Execution**: YES 鈥?6 waves + Final verification
> **Critical Path**: Types/Schema 鈫?Backend Parsing 鈫?Entry Page 鈫?Generation Flow 鈫?Optimization Flow 鈫?Diagnosis Flow 鈫?Phase 4 鈫?Tests 鈫?Verification

---

## Context

### Original Request
鐢ㄦ埛瑕佹眰鎸夌収 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` 璁捐鏂囨。锛屽叏闈㈠疄鏂界畝鍘嗗伐鍧?2.0 鍗囩骇锛岃鐩栧叏閮?4 涓?Phase銆?

### Interview Summary
**Key Discussions**:
- **鏁版嵁妯″瀷**: 閲囩敤缁撴瀯鍖?JSON锛坰ections鈫抜tems鈫抌ullets锛夛紝鍙栦唬褰撳墠 LaTeX 瀛楃涓插瓨鍌?
- **鏂囦欢瑙ｆ瀽**: 绾?Node.js 鏂规锛坢ammoth for .docx, pdfjs-dist for .pdf锛?
- **鍙鍖?*: 缁х画鑷畾涔?SVG锛堟墿灞曠幇鏈?JobRadar 妯″紡锛?
- **鍚庣 API**: 鏂板涓撶敤绔偣锛?api/resume/upload, /api/resume/score, /api/resume/diagnose锛?
- **璺敱**: 宓屽璺敱锛?resume 鈫?鍏ュ彛, /resume/generate, /resume/optimize, /resume/diagnose锛?
- **娴嬭瘯绛栫暐**: 鍏堝疄鐜板悗琛ユ祴璇曪紙vitest锛?
- **鑼冨洿**: 鍏ㄩ儴 4 涓?Phase

**Research Findings**:
- 褰撳墠 ResumeEditor.tsx 鐢?LaTeX鈫扝TML regex 瑙ｆ瀽锛堣剢寮憋級锛岄渶鏇挎崲涓虹粨鏋勫寲 JSON 鏁版嵁椹卞姩鐨?React 妯℃澘
- ChatPanel 宸叉敮鎸?rightContent + mobileTabs锛屽彲澶嶇敤浜庝笁涓瓙鍔熻兘
- multer 宸插湪 server.js 閰嶇疆浣嗘湭浣跨敤锛屽彲鐩存帴鐢ㄤ簬鏂囦欢涓婁紶
- JobRadar 鎻愪緵浜嗚嚜瀹氫箟 SVG 闆疯揪鍥炬ā寮忥紝鍙墿灞曠敤浜庤瘖鏂姛鑳?
- SSE 宸茬敤浜庤亰澶╂祦寮忎紶杈擄紝鍙敤浜庡疄鏃剁畝鍘嗘洿鏂?

### Metis Review
**Identified Gaps** (addressed):
- **CRITICAL**: pdf-parse 鏈?DoS 婕忔礊涓斾笉鍐嶇淮鎶?鈫?鏀圭敤 pdfjs-dist锛圡ozilla 缁存姢锛孉pache-2.0锛?
- **CRITICAL**: mammoth.js 杈撳嚭鍚師濮?HTML锛屽瓨鍦?XSS 椋庨櫓 鈫?蹇呴』鐢?DOMPurify 娑堟瘨
- **HIGH**: PDF 涓枃瀛楃闇€瑕?CMAP 閰嶇疆 鈫?鍔犲叆瀹炴柦璁″垝
- **HIGH**: 鏂囦欢瑙ｆ瀽搴斿湪 Worker 绾跨▼涓墽琛?鈫?闃叉闃诲浜嬩欢寰幆
- **MEDIUM**: 鏂囦欢绫诲瀷搴旈獙璇?magic bytes 鑰岄潪浠呮墿灞曞悕

---

## Work Objectives

### Core Objective
灏嗗綋鍓嶅崟涓€鐨勭畝鍘嗗璇濋〉闈㈠崌绾т负涓夊姛鑳斤紙鐢熸垚/浼樺寲/璇婃柇锛? 鍙屾ā寮忥紙鍗忎綔/鑷┚锛夌殑瀹屾暣 AI 绠€鍘嗗钩鍙帮紝瑕嗙洊浠?MVP 鍒伴珮绾у姛鑳界殑鍏ㄩ儴 4 涓?Phase銆?

### Concrete Deliverables
- 缁撴瀯鍖栫畝鍘?JSON 鏁版嵁妯″瀷 + TypeScript 绫诲瀷瀹氫箟
- 宓屽璺敱绯荤粺锛?resume, /resume/generate, /resume/optimize, /resume/diagnose锛?
- 涓夐€変竴鍗＄墖寮忓叆鍙ｉ〉缁勪欢
- 4-6 濂?React 绠€鍘嗘ā鏉跨粍浠?
- 鏂囦欢涓婁紶 + 瑙ｆ瀽鏈嶅姟锛?docx via mammoth, .pdf via pdfjs-dist锛?
- 3 涓笓鐢ㄥ悗绔?Agent Prompt锛堢敓鎴愬櫒銆佷紭鍖栧櫒銆佽瘖鏂笀锛?
- 瀵硅瘽寮忎俊鎭敹闆?+ STAR/XYZ 鑷姩閲嶅啓寮曟搸
- 浜旂淮搴﹁瘎鍒嗗紩鎿庯紙ATS 25% + 鍐呭 25% + 鍖归厤 20% + 缁撴瀯 15% + 璇█ 15%锛?
- 鍗忎綔/鑷┚鍙屾ā寮忕郴缁?+ Toggle 缁勪欢 + 鏅鸿兘鎺ㄨ崘鍒囨崲
- 閫愭潯浼樺寲浜や簰鐣岄潰锛堥噰绾?鑷敼/璺宠繃锛?
- 璇婃柇鍙鍖栫粍浠讹紙闆疯揪鍥俱€佹妧鑳界煩闃点€佺粡鍘嗗鐓с€佺患鍚堜华琛ㄧ洏锛?
- 璇婃柇鎶ュ憡 PDF 瀵煎嚭
- 璇婃柇鈫掍紭鍖栨祦绋嬭鎺?
- 澶氳瑷€鏀寔锛堜腑/鑻憋級
- 琛屼笟瀹氬埗鍖栨ā鏉夸笌鎻愰棶绛栫暐
- 绠€鍘嗙増鏈鐞嗙郴缁?
- 鏁版嵁鍒嗘瀽浠〃鐩?

### Definition of Done
- [x] 涓変釜瀛愬姛鑳藉潎鍙€氳繃鍏ュ彛椤垫甯歌闂拰浣跨敤
- [x] 鏂囦欢涓婁紶鏀寔 .docx 鍜?.pdf锛屼腑鏂囧唴瀹规纭В鏋?
- [x] 鍙屾ā寮忓垏鎹㈡甯稿伐浣滐紝鍗忎綔妯″紡闇€纭銆佽嚜椹炬ā寮忚嚜鍔ㄦ墽琛?
- [x] 璇勫垎寮曟搸杩斿洖浜旂淮搴﹁瘎鍒嗕笖鍚堢悊
- [x] 璇婃柇鍙鍖栫粍浠舵纭覆鏌?
- [x] 澶氳瑷€鍒囨崲姝ｅ父
- [x] 绠€鍘嗙増鏈彲淇濆瓨鍜屽洖婧?
- [x] `pnpm run dev` 鍓嶅悗绔甯稿惎鍔?
- [x] `pnpm test` 鍏ㄩ儴閫氳繃

### Must Have
- 缁撴瀯鍖?JSON 鏁版嵁妯″瀷锛堥潪 LaTeX 瀛楃涓诧級
- mammoth.js 杈撳嚭蹇呴』缁?DOMPurify 娑堟瘨锛圶SS 闃叉姢锛?
- PDF 瑙ｆ瀽浣跨敤 pdfjs-dist锛堥潪 pdf-parse锛?
- PDF 瑙ｆ瀽閰嶇疆 CMAP 鏀寔涓枃
- 鏂囦欢涓婁紶楠岃瘉 magic bytes + 鏂囦欢澶у皬闄愬埗锛?0MB锛?
- 瑙ｆ瀽瓒呮椂淇濇姢锛?0s锛?
- 姣忎釜妯℃澘蹇呴』鏄嫭绔?React 缁勪欢
- 鍗忎綔妯″紡涓洪粯璁ゆā寮?

### Must NOT Have (Guardrails)
- **涓嶄娇鐢?pdf-parse**锛堝凡鐭ュ畨鍏ㄦ紡娲烇級
- **涓嶇洿鎺ユ覆鏌?mammoth 杈撳嚭**锛堝繀椤?DOMPurify 娑堟瘨锛?
- **涓嶅湪涓荤嚎绋嬭В鏋?PDF**锛堜娇鐢?Worker锛?
- **涓嶄俊浠绘枃浠舵墿灞曞悕**锛堥獙璇?magic bytes锛?
- **涓嶅瓨鍌ㄥ師濮嬩笂浼犳枃浠?*锛堣В鏋愬悗鍒犻櫎鎴栦粎鐢ㄥ唴瀛樼紦鍐诧級
- **涓嶅仛 OCR**锛堟壂鎻忕増 PDF 涓嶅湪鑼冨洿鍐咃級
- **涓嶄繚璇佺湡瀹?ATS 璇勫垎**锛堜及绠楋紝闈炵湡瀹?ATS 绯荤粺锛?
- **涓嶅仛鎵嬪啓绠€鍘嗚瘑鍒?*
- **涓嶆敮鎸佽秴杩?20 椤电殑鏂囨。**锛堢畝鍘嗗簲涓?1-2 椤碉級
- **涓嶈繃搴︽娊璞?* 鈥?缁勪欢淇濇寔 flat锛屼笉瓒呭墠璁捐
- **涓嶆坊鍔犱笉蹇呰鐨勬敞閲?* 鈥?浠ｇ爜鑷В閲婁紭鍏?

---

## Verification Strategy (MANDATORY)

> **ZERO HUMAN INTERVENTION** 鈥?ALL verification is agent-executed. No exceptions.

### Test Decision
- **Infrastructure exists**: NO锛堝綋鍓嶆棤娴嬭瘯妗嗘灦锛?
- **Automated tests**: YES (Tests-after) 鈥?Wave 6 鎼缓 vitest + 琛ュ啓鏍稿績娴嬭瘯
- **Framework**: vitest + @testing-library/react + Playwright (E2E)
- **Flow**: 鍏堝畬鎴愬姛鑳藉疄鐜帮紙Wave 1-5锛夛紝Wave 6 鎼缓娴嬭瘯鍩虹璁炬柦骞惰ˉ鍐欐祴璇?

### QA Policy
Every task MUST include agent-executed QA scenarios.
Evidence saved to `.sisyphus/evidence/task-{N}-{scenario-slug}.{ext}`.

- **Frontend/UI**: Use Playwright 鈥?Navigate, interact, assert DOM, screenshot
- **TUI/CLI**: Use interactive_bash (tmux) 鈥?Run command, send keystrokes, validate output
- **API/Backend**: Use Bash (curl) 鈥?Send requests, assert status + response fields
- **Library/Module**: Use Bash (bun/node REPL) 鈥?Import, call functions, compare output

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Foundation 鈥?types, routing, shared UI, backend infra):
鈹溾攢鈹€ Task 1: 缁撴瀯鍖栫畝鍘?JSON Schema + TypeScript 绫诲瀷瀹氫箟 [quick]
鈹溾攢鈹€ Task 2: 宓屽璺敱绯荤粺 + 鍏ュ彛椤甸鏋?[quick]
鈹溾攢鈹€ Task 3: 鍏变韩 UI 缁勪欢锛圱oggle, ProgressBar, FileUpload, ScoreCard锛?[visual-engineering]
鈹溾攢鈹€ Task 4: 鍚庣鏂囦欢涓婁紶绔偣 + 瑙ｆ瀽鏈嶅姟锛坢ammoth + pdfjs-dist锛?[deep]
鈹溾攢鈹€ Task 5: 3 涓笓鐢?Agent Prompt锛堢敓鎴?浼樺寲/璇婃柇锛?[unspecified-high]
鈹溾攢鈹€ Task 6: React 绠€鍘嗘ā鏉跨郴缁燂紙4 濂楁ā鏉跨粍浠讹級 [visual-engineering]
鈹斺攢鈹€ Task 7: 鍗忎綔/鑷┚妯″紡鐘舵€佺鐞?+ ChatPanel 鎵╁睍 [unspecified-high]

Wave 2 (Phase 1 MVP 鈥?AI 绠€鍘嗙敓鎴?:
鈹溾攢鈹€ Task 8: 涓夐€変竴鍗＄墖寮忓叆鍙ｉ〉锛堝畬鏁?UI + 鍔ㄦ晥锛?[visual-engineering]
鈹溾攢鈹€ Task 9: 妯℃澘閫夋嫨鍣ㄧ粍浠?[visual-engineering]
鈹溾攢鈹€ Task 10: 瀵硅瘽寮忎俊鎭敹闆嗗紩鎿庯紙澶氳疆鍔ㄦ€佹彁闂級 [deep]
鈹溾攢鈹€ Task 11: 瀹炴椂绠€鍘嗘覆鏌撳櫒锛圝SON鈫掓ā鏉库啋棰勮锛?[deep]
鈹溾攢鈹€ Task 12: STAR/XYZ 鑷姩閲嶅啓 + 鍩虹 ATS 璇勫垎寮曟搸 [deep]
鈹斺攢鈹€ Task 13: 绠€鍘嗗鍑烘湇鍔★紙PDF + DOCX锛?[unspecified-high]

Wave 3 (Phase 2 鈥?AI 绠€鍘嗕紭鍖?+ 鍙屾ā寮?:
鈹溾攢鈹€ Task 14: 涓婁紶鈫掕В鏋愨啋娓叉煋娴佺▼ [unspecified-high]
鈹溾攢鈹€ Task 15: 浜旂淮搴﹁瘎鍒嗘姤鍛婄粍浠?[visual-engineering]
鈹溾攢鈹€ Task 16: 閫愭潯浼樺寲浜や簰鐣岄潰 [deep]
鈹溾攢鈹€ Task 17: 鍗忎綔/鑷┚妯″紡 Toggle + 宸ュ叿鏍?[visual-engineering]
鈹溾攢鈹€ Task 18: 鑷┚妯″紡鑷姩鎵ц + 淇敼鏃ュ織 [deep]
鈹斺攢鈹€ Task 19: 鏅鸿兘妯″紡鎺ㄨ崘锛堣繛缁悓鎰忚Е鍙戯級 [unspecified-high]

Wave 4 (Phase 3 鈥?AI 绠€鍘嗚瘖鏂?:
鈹溾攢鈹€ Task 20: 璇婃柇杈撳叆鐣岄潰锛堜笂浼犵畝鍘?+ 绮樿创 JD锛?[visual-engineering]
鈹溾攢鈹€ Task 21: JD 鍒嗘瀽寮曟搸锛堝叧閿瘝鎻愬彇 + 宀椾綅鐢诲儚锛?[deep]
鈹溾攢鈹€ Task 22: 鍖归厤搴﹂浄杈惧浘缁勪欢 [visual-engineering]
鈹溾攢鈹€ Task 23: 鎶€鑳藉樊璺濈煩闃?+ 缁忓巻鐩稿叧搴︾粍浠?[visual-engineering]
鈹溾攢鈹€ Task 24: 缁煎悎璇婃柇浠〃鐩?[visual-engineering]
鈹溾攢鈹€ Task 25: 璇婃柇鈫掍紭鍖栨祦绋嬭鎺?[unspecified-high]
鈹斺攢鈹€ Task 26: 璇婃柇鎶ュ憡 PDF 瀵煎嚭 [unspecified-high]

Wave 5 (Phase 4 鈥?楂樼骇鍔熻兘):
鈹溾攢鈹€ Task 27: 澶氳瑷€鏀寔妗嗘灦锛坕18n 涓?鑻卞垏鎹級 [unspecified-high]
鈹溾攢鈹€ Task 28: 琛屼笟瀹氬埗鍖栨ā鏉?+ 鎻愰棶绛栫暐 [deep]
鈹溾攢鈹€ Task 29: 绠€鍘嗙増鏈鐞嗙郴缁?[deep]
鈹斺攢鈹€ Task 30: 鏁版嵁鍒嗘瀽浠〃鐩橈紙浜у搧渚э級 [visual-engineering]

Wave 6 (娴嬭瘯鍩虹璁炬柦 + 鏍稿績娴嬭瘯):
鈹溾攢鈹€ Task 31: vitest + testing-library 鎼缓 [quick]
鈹溾攢鈹€ Task 32: 鍚庣 API 娴嬭瘯锛坲pload/score/diagnose锛?[unspecified-high]
鈹溾攢鈹€ Task 33: 鍓嶇缁勪欢娴嬭瘯锛堝叆鍙ｉ〉/妯℃澘/璇勫垎锛?[unspecified-high]
鈹斺攢鈹€ Task 34: Playwright E2E 娴嬭瘯锛堝畬鏁存祦绋嬶級 [unspecified-high]

Wave FINAL (After ALL tasks 鈥?4 parallel reviews, then user okay):
鈹溾攢鈹€ Task F1: Plan compliance audit (oracle)
鈹溾攢鈹€ Task F2: Code quality review (unspecified-high)
鈹溾攢鈹€ Task F3: Real manual QA (unspecified-high)
鈹斺攢鈹€ Task F4: Scope fidelity check (deep)
-> Present results -> Get explicit user okay

Critical Path: T1 鈫?T4 鈫?T8 鈫?T10/T11 鈫?T14 鈫?T16 鈫?T20/T21 鈫?T24 鈫?T27 鈫?T31 鈫?F1-F4 鈫?user okay
Parallel Speedup: ~65% faster than sequential
Max Concurrent: 7 (Wave 1)
```

### Dependency Matrix

| Task | Depends On | Blocks | Wave |
|------|-----------|--------|------|
| 1 | 鈥?| 4,5,6,7,10,11,12,14,21 | 1 |
| 2 | 鈥?| 8,9,14,20 | 1 |
| 3 | 鈥?| 8,9,15,17,20,22,23,24 | 1 |
| 4 | 1 | 14,20 | 1 |
| 5 | 1 | 10,12,16,18,21 | 1 |
| 6 | 1 | 9,11 | 1 |
| 7 | 1 | 16,17,18,19 | 1 |
| 8 | 2,3 | 鈥?| 2 |
| 9 | 3,6 | 10 | 2 |
| 10 | 5,9 | 鈥?| 2 |
| 11 | 1,6 | 13 | 2 |
| 12 | 1,5 | 15,16 | 2 |
| 13 | 11 | 26 | 2 |
| 14 | 1,2,4 | 15,16 | 3 |
| 15 | 3,12,14 | 24 | 3 |
| 16 | 5,7,12,14 | 鈥?| 3 |
| 17 | 3,7 | 18,19 | 3 |
| 18 | 5,7,17 | 鈥?| 3 |
| 19 | 7,17 | 鈥?| 3 |
| 20 | 2,3,4 | 21,25 | 4 |
| 21 | 1,5 | 22,23,24 | 4 |
| 22 | 3,21 | 24 | 4 |
| 23 | 3,21 | 24 | 4 |
| 24 | 15,22,23 | 25,26 | 4 |
| 25 | 14,24 | 鈥?| 4 |
| 26 | 13,24 | 鈥?| 4 |
| 27 | ALL Phase 1-3 | 28 | 5 |
| 28 | 5,6,27 | 鈥?| 5 |
| 29 | 1,11 | 鈥?| 5 |
| 30 | ALL Phase 1-3 | 鈥?| 5 |
| 31 | 鈥?| 32,33,34 | 6 |
| 32 | 4,31 | 鈥?| 6 |
| 33 | 31 | 鈥?| 6 |
| 34 | 31 | 鈥?| 6 |

### Agent Dispatch Summary

- **Wave 1**: **7 tasks** 鈥?T1鈫抈quick`, T2鈫抈quick`, T3鈫抈visual-engineering`, T4鈫抈deep`, T5鈫抈unspecified-high`, T6鈫抈visual-engineering`, T7鈫抈unspecified-high`
- **Wave 2**: **6 tasks** 鈥?T8鈫抈visual-engineering`, T9鈫抈visual-engineering`, T10鈫抈deep`, T11鈫抈deep`, T12鈫抈deep`, T13鈫抈unspecified-high`
- **Wave 3**: **6 tasks** 鈥?T14鈫抈unspecified-high`, T15鈫抈visual-engineering`, T16鈫抈deep`, T17鈫抈visual-engineering`, T18鈫抈deep`, T19鈫抈unspecified-high`
- **Wave 4**: **7 tasks** 鈥?T20鈫抈visual-engineering`, T21鈫抈deep`, T22鈫抈visual-engineering`, T23鈫抈visual-engineering`, T24鈫抈visual-engineering`, T25鈫抈unspecified-high`, T26鈫抈unspecified-high`
- **Wave 5**: **4 tasks** 鈥?T27鈫抈unspecified-high`, T28鈫抈deep`, T29鈫抈deep`, T30鈫抈visual-engineering`
- **Wave 6**: **4 tasks** 鈥?T31鈫抈quick`, T32鈫抈unspecified-high`, T33鈫抈unspecified-high`, T34鈫抈unspecified-high`
- **FINAL**: **4 tasks** 鈥?F1鈫抈oracle`, F2鈫抈unspecified-high`, F3鈫抈unspecified-high`, F4鈫抈deep`

---

## TODOs

### Wave 1 鈥?Foundation & Infrastructure

- [x] 1. 缁撴瀯鍖栫畝鍘?JSON Schema + TypeScript 绫诲瀷瀹氫箟

  **What to do**:
  - 鍦?`types/resume.ts` 涓畾涔夊畬鏁寸殑绠€鍘嗙粨鏋勫寲鏁版嵁妯″瀷鎺ュ彛锛?
    - `ResumeData`: 椤跺眰缁撴瀯锛屽寘鍚?`meta`锛堟ā鏉縄D銆佽瑷€銆佺増鏈彿锛夈€乣personalInfo`銆乣summary`銆乣sections[]`
    - `ResumeSection`: 閫氱敤绔犺妭绫诲瀷锛坋ducation, experience, projects, skills, awards, volunteer锛?
    - `ResumeBullet`: 鍗曟潯缁忓巻鎻忚堪锛屽惈 `raw`锛堝師濮嬫枃瀛楋級銆乣rewritten`锛圫TAR/XYZ 鏀瑰啓鐗堬級銆乣metrics[]`锛堥噺鍖栨暟鎹級
    - `ResumeScore`: 浜旂淮搴﹁瘎鍒嗙粨鏋勶紙ats, content, jobMatch, structure, language, overall锛?
    - `DiagnosisResult`: 璇婃柇缁撴灉鍚?`radarData`, `skillGap`, `experienceCorrelation`
  - 鍦?`types.ts` 涓墿灞?`AgentId` 鏋氫妇锛屾坊鍔?`RESUME_GENERATOR`, `RESUME_OPTIMIZER`, `RESUME_DIAGNOSTICIAN`
  - 瀹氫箟 `ResumeMode` 绫诲瀷锛歚'copilot' | 'autopilot'`
  - 瀹氫箟 `ResumeFeature` 绫诲瀷锛歚'generate' | 'optimize' | 'diagnose'`
  - 涓烘枃浠朵笂浼犲畾涔?`ParsedResumeResult` 鎺ュ彛锛堣В鏋愮姸鎬併€佸師濮嬫枃鏈€佺粨鏋勫寲鏁版嵁銆侀敊璇俊鎭級

  **Must NOT do**:
  - 涓嶅畾涔変换浣?LaTeX 鐩稿叧绫诲瀷锛堟暟鎹ā鍨嬪畬鍏ㄨ劚绂?LaTeX锛?
  - 涓嶈繃搴﹀祵濂楋紙淇濇寔 3 灞備互鍐咃細ResumeData 鈫?Section 鈫?Bullet锛?

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 绾被鍨嬪畾涔夛紝鏃犲鏉傞€昏緫锛屽崟鏂囦欢涓轰富
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `frontend-ui-ux`: 鏃?UI 宸ヤ綔

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 2-7)
  - **Blocks**: Tasks 4, 5, 6, 7, 10, 11, 12, 14, 21
  - **Blocked By**: None

  **References**:

  **Pattern References**:
  - `types.ts:1-119` 鈥?鐜版湁 AgentId 鏋氫妇銆丆hatMessage銆丷esumeState銆乁serProfile 绫诲瀷瀹氫箟锛岄伒寰浉鍚屽懡鍚嶉鏍?
  - `constants.ts:1-30` 鈥?AGENTS_CONFIG 缁撴瀯锛屼簡瑙ｇ幇鏈?agent 閰嶇疆妯″紡

  **API/Type References**:
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:46-56` 鈥?浜旂淮搴﹁瘎鍒嗕綋绯诲畾涔夛紙鏉冮噸鍜岀淮搴﹀悕绉帮級
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:345-407` 鈥?璇婃柇鍙鍖栨暟鎹粨鏋勯渶姹傦紙闆疯揪鍥俱€佹妧鑳界煩闃点€佺粡鍘嗗鐓э級

  **WHY Each Reference Matters**:
  - `types.ts` 纭繚鏂扮被鍨嬩笌鐜版湁绫诲瀷椋庢牸涓€鑷达紝AgentId 鏋氫妇鎵╁睍涓嶇牬鍧忕幇鏈変唬鐮?
  - 璁捐鏂囨。涓殑璇勫垎浣撶郴瀹氫箟浜嗙簿纭殑鏉冮噸鍜岀淮搴﹀悕锛屽繀椤诲湪绫诲瀷涓畬鍏ㄥ弽鏄?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: TypeScript 缂栬瘧楠岃瘉
    Tool: Bash
    Preconditions: 椤圭洰宸插畨瑁呬緷璧?
    Steps:
      1. 杩愯 `npx tsc --noEmit`
      2. 妫€鏌ヨ緭鍑轰腑鏃?types/resume.ts 鐩稿叧閿欒
    Expected Result: 闆剁被鍨嬮敊璇?
    Failure Indicators: 杈撳嚭鍖呭惈 "error TS" + "resume.ts"
    Evidence: .sisyphus/evidence/task-1-tsc-check.txt

  Scenario: 绫诲瀷瀹屾暣鎬ч獙璇?
    Tool: Bash (node)
    Preconditions: types/resume.ts 宸插垱寤?
    Steps:
      1. 鐢?grep 楠岃瘉 ResumeData, ResumeSection, ResumeBullet, ResumeScore, DiagnosisResult 鎺ュ彛鍧囧凡瀹氫箟
      2. 楠岃瘉 AgentId 鏋氫妇鍖呭惈 RESUME_GENERATOR, RESUME_OPTIMIZER, RESUME_DIAGNOSTICIAN
      3. 楠岃瘉 ResumeMode 鍜?ResumeFeature 绫诲瀷宸插畾涔?
    Expected Result: 鎵€鏈夋帴鍙ｅ拰绫诲瀷鍧囧瓨鍦?
    Failure Indicators: grep 鏈壘鍒伴鏈熺被鍨嬪悕绉?
    Evidence: .sisyphus/evidence/task-1-type-completeness.txt
  ```

  **Commit**: YES
  - Message: `feat(resume): add structured JSON schema and TypeScript types`
  - Files: `types/resume.ts`, `types.ts`
  - Pre-commit: `npx tsc --noEmit`

- [x] 2. 宓屽璺敱绯荤粺 + 鍏ュ彛椤甸鏋?

  **What to do**:
  - 淇敼 `App.tsx` 璺敱閰嶇疆锛?
    - 灏?`/resume` 鏀逛负宓屽璺敱缁撴瀯
    - `/resume` 鈥?鍏ュ彛椤碉紙ResumeEntryPage锛?
    - `/resume/generate` 鈥?AI 绠€鍘嗙敓鎴愶紙ResumeGeneratePage锛?
    - `/resume/optimize` 鈥?AI 绠€鍘嗕紭鍖栵紙ResumeOptimizePage锛?
    - `/resume/diagnose` 鈥?AI 绠€鍘嗚瘖鏂紙ResumeDiagnosePage锛?
  - 鍒涘缓 `pages/ResumeEntryPage.tsx` 楠ㄦ灦缁勪欢锛堜笁涓崱鐗囧崰浣嶏紝鍚庣画 Task 8 瀹屽杽 UI锛?
  - 鍒涘缓 `pages/ResumeGeneratePage.tsx` 楠ㄦ灦锛堢┖ ChatPanel + 鍙充晶棰勮鍗犱綅锛?
  - 鍒涘缓 `pages/ResumeOptimizePage.tsx` 楠ㄦ灦
  - 鍒涘缓 `pages/ResumeDiagnosePage.tsx` 楠ㄦ灦
  - 淇濈暀鐜版湁 `pages/ResumePage.tsx` 浣滀负鍙傝€冿紝浣嗚矾鐢变笉鍐嶆寚鍚戝畠
  - 渚ц竟鏍?绠€鍘嗗伐鍧?閾炬帴鏀逛负鎸囧悜 `/resume`锛堝叆鍙ｉ〉锛?

  **Must NOT do**:
  - 涓嶅垹闄?ResumePage.tsx锛堜繚鐣欎綔涓哄弬鑰冿級
  - 楠ㄦ灦椤甸潰涓嶅仛澶嶆潅 UI锛堝彧鏄矾鐢卞崰浣?+ 鍩虹甯冨眬锛?

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 璺敱閰嶇疆 + 楠ㄦ灦缁勪欢鍒涘缓锛屾敼鍔ㄦ竻鏅?
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 3-7)
  - **Blocks**: Tasks 8, 9, 14, 20
  - **Blocked By**: None

  **References**:

  **Pattern References**:
  - `App.tsx:1-302` 鈥?鐜版湁璺敱閰嶇疆锛圚ashRouter + Routes锛夛紝渚ц竟鏍忕粨鏋勶紝SidebarItem 缁勪欢妯″紡
  - `pages/ResumePage.tsx:1-159` 鈥?鐜版湁绠€鍘嗛〉闈㈢粨鏋勶紙ChatPanel 浣跨敤鏂瑰紡銆乵obileTabs 妯″紡銆佺姸鎬佺鐞嗘ā寮忥級

  **WHY Each Reference Matters**:
  - `App.tsx` 鐨勮矾鐢卞拰渚ц竟鏍忓繀椤讳繚鎸佷竴鑷撮鏍硷紝宓屽璺敱闇€瑕佹纭泦鎴?
  - `ResumePage.tsx` 灞曠ず浜?ChatPanel + rightContent 鐨勯泦鎴愭柟寮忥紝楠ㄦ灦椤甸潰搴斿鐢ㄦ妯″紡

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 璺敱瀵艰埅楠岃瘉
    Tool: Playwright
    Preconditions: 寮€鍙戞湇鍔″櫒杩愯 (pnpm run dev)
    Steps:
      1. 鎵撳紑 http://localhost:5173/#/resume
      2. 鏂█椤甸潰鍖呭惈涓変釜鍔熻兘鍏ュ彛锛堟枃鏈尮閰?浠庨浂寮€濮?銆?绮惧噯浼樺寲"銆?鍏ㄩ潰璇婃柇"鎴栧崰浣嶆枃鏈級
      3. 鐐瑰嚮绗竴涓叆鍙ｏ紝鏂█ URL 鍙樹负 /#/resume/generate
      4. 娴忚鍣ㄥ悗閫€锛屾柇瑷€鍥炲埌 /#/resume
      5. 鐩存帴璁块棶 /#/resume/optimize锛屾柇瑷€椤甸潰娓叉煋
      6. 鐩存帴璁块棶 /#/resume/diagnose锛屾柇瑷€椤甸潰娓叉煋
    Expected Result: 鎵€鏈?4 涓矾鐢卞潎姝ｅ父娓叉煋锛屽鑸纭?
    Failure Indicators: 404 椤甸潰鎴栫┖鐧介〉闈?
    Evidence: .sisyphus/evidence/task-2-routing.png

  Scenario: 渚ц竟鏍忓鑸獙璇?
    Tool: Playwright
    Preconditions: 寮€鍙戞湇鍔″櫒杩愯
    Steps:
      1. 鎵撳紑 http://localhost:5173
      2. 鐐瑰嚮渚ц竟鏍?绠€鍘嗗伐鍧?
      3. 鏂█ URL 涓?/#/resume
      4. 鏂█渚ц竟鏍忚椤归珮浜?
    Expected Result: 渚ц竟鏍忓鑸埌鍏ュ彛椤?
    Failure Indicators: URL 涓嶆纭垨楂樹寒鐘舵€侀敊璇?
    Evidence: .sisyphus/evidence/task-2-sidebar.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add nested routing system and page skeletons`
  - Files: `App.tsx`, `pages/ResumeEntryPage.tsx`, `pages/ResumeGeneratePage.tsx`, `pages/ResumeOptimizePage.tsx`, `pages/ResumeDiagnosePage.tsx`
  - Pre-commit: `npx tsc --noEmit`

- [x] 3. 鍏变韩 UI 缁勪欢锛圱oggle, ProgressBar, FileUpload, ScoreCard锛?

  **What to do**:
  - 鍒涘缓 `components/shared/` 鐩綍锛屾彁鍙?鍒涘缓浠ヤ笅鍙鐢ㄧ粍浠讹細
  - **Toggle.tsx**: 浠?`App.tsx` SettingsModal 涓彁鍙?toggle switch 妯″紡锛屽皝瑁呬负鐙珛缁勪欢
    - Props: `checked`, `onChange`, `labelLeft`, `labelRight`, `iconLeft?`, `iconRight?`
    - 鏀寔鑷畾涔夐鑹蹭富棰?
  - **ProgressBar.tsx**: 甯︾櫨鍒嗘瘮鏍囩鐨勮繘搴︽潯
    - Props: `value` (0-100), `label?`, `color?`, `size?` ('sm'|'md'|'lg'), `animated?`
    - 鏀寔娓愬彉鑹插拰鍔ㄧ敾濉厖
  - **FileUpload.tsx**: 鎷栨嫿涓婁紶缁勪欢
    - Props: `accept` (MIME types), `maxSize` (bytes), `onUpload`, `onError`
    - 鏀寔鎷栨嫿鍖哄煙 + 鐐瑰嚮閫夋嫨
    - 鏄剧ず鏂囦欢鍚嶃€佸ぇ灏忋€佺被鍨?
    - 涓婁紶杩涘害鎸囩ず
    - 楠岃瘉鏂囦欢澶у皬鍜岀被鍨嬶紙鍓嶇棰勯獙璇侊級
  - **ScoreCard.tsx**: 璇勫垎鍗＄墖缁勪欢
    - Props: `score` (0-100), `label`, `color?`, `icon?`
    - 鍦嗗舰鎴栨柟褰㈣瘎鍒嗗睍绀?
  - 鎵€鏈夌粍浠堕伒寰幇鏈?Tailwind 鏆楄壊涓婚锛屾敮鎸?dark mode

  **Must NOT do**:
  - 涓嶅紩鍏ュ閮?UI 搴?
  - 涓嶅仛杩囧害鎶借薄锛堟瘡涓粍浠朵繚鎸?< 150 琛岋級

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: UI 缁勪欢寮€鍙戯紝闇€瑕佽瑙夎璁¤兘鍔?
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: UI 缁勪欢璁捐鍜屼氦浜掓ā寮?

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 2, 4-7)
  - **Blocks**: Tasks 8, 9, 15, 17, 20, 22, 23, 24
  - **Blocked By**: None

  **References**:

  **Pattern References**:
  - `App.tsx:180-220` 鈥?鐜版湁 SettingsModal 涓殑 toggle switch 瀹炵幇锛堜袱鐘舵€?div + 婊戝姩鎸囩ず鍣級
  - `components/ChatPanel.tsx:50-80` 鈥?鐜版湁鏂囦欢闄勪欢 UI锛坧aperclip button + hidden input + file preview pill锛?
  - `components/JobRadar.tsx:1-鍏ㄦ枃` 鈥?鑷畾涔?SVG 缁勪欢妯″紡锛坧rops 椹卞姩銆乀ailwind 绫诲悕锛?

  **External References**:
  - `tailwind.config.js` 鈥?棰滆壊 tokens锛坆ackground, surface, border, accent锛夊拰鍔ㄧ敾瀹氫箟

  **WHY Each Reference Matters**:
  - SettingsModal toggle 鏄幇鏈夋ā寮忥紝鎻愬彇鑰岄潪閲嶅啓
  - ChatPanel file UI 灞曠ず浜嗘枃浠堕€夋嫨鐨勫熀纭€浜や簰锛孎ileUpload 闇€瑕佸寮轰絾淇濇寔椋庢牸涓€鑷?
  - JobRadar 灞曠ず浜嗚嚜瀹氫箟缁勪欢鐨?props 璁捐鍜?Tailwind 闆嗘垚鏂瑰紡

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: Toggle 缁勪欢鍔熻兘楠岃瘉
    Tool: Playwright
    Preconditions: 鍒涘缓涓€涓寘鍚?Toggle 鐨勬祴璇曢〉闈㈡垨 Storybook
    Steps:
      1. 娓叉煋 Toggle 缁勪欢锛堥粯璁?unchecked锛?
      2. 鏂█鏄剧ず labelLeft 鏂囨湰
      3. 鐐瑰嚮 Toggle
      4. 鏂█ checked 鐘舵€佸彉涓?true锛堣瑙夛細鎸囩ず鍣ㄦ粦鍔ㄥ埌鍙充晶锛?
    Expected Result: Toggle 姝ｇ‘鍒囨崲鐘舵€?
    Failure Indicators: 鐐瑰嚮鏃犲弽搴旀垨鎸囩ず鍣ㄤ笉绉诲姩
    Evidence: .sisyphus/evidence/task-3-toggle.png

  Scenario: FileUpload 鎷栨嫿涓婁紶楠岃瘉
    Tool: Playwright
    Preconditions: FileUpload 缁勪欢娓叉煋鍦ㄩ〉闈笂
    Steps:
      1. 鍒涘缓涓€涓?.docx 娴嬭瘯鏂囦欢
      2. 妯℃嫙鎷栨嫿鏂囦欢鍒颁笂浼犲尯鍩?
      3. 鏂█鏂囦欢鍚嶆樉绀哄湪棰勮鍖?
      4. 灏濊瘯涓婁紶涓€涓?>10MB 鐨勬枃浠?
      5. 鏂█閿欒鎻愮ず"鏂囦欢杩囧ぇ"
    Expected Result: 鏈夋晥鏂囦欢琚帴鍙楋紝杩囧ぇ鏂囦欢琚嫆缁?
    Failure Indicators: 鎷栨嫿鏃犲弽搴旀垨澶ф枃浠朵笉鎶ラ敊
    Evidence: .sisyphus/evidence/task-3-fileupload.png

  Scenario: ProgressBar 娓叉煋楠岃瘉
    Tool: Playwright
    Preconditions: ProgressBar 缁勪欢娓叉煋鍦ㄩ〉闈笂
    Steps:
      1. 娓叉煋 ProgressBar value=68, label="ATS 鍏煎鎬?
      2. 鏂█杩涘害鏉″～鍏呭搴︾害涓?68%
      3. 鏂█鏍囩鏂囨湰鍖呭惈 "ATS 鍏煎鎬? 鍜?"68%"
    Expected Result: 杩涘害鏉℃纭覆鏌撶櫨鍒嗘瘮鍜屾爣绛?
    Failure Indicators: 瀹藉害涓嶆纭垨鏍囩缂哄け
    Evidence: .sisyphus/evidence/task-3-progressbar.png
  ```

  **Commit**: YES
  - Message: `feat(ui): add shared components (Toggle, ProgressBar, FileUpload, ScoreCard)`
  - Files: `components/shared/Toggle.tsx`, `components/shared/ProgressBar.tsx`, `components/shared/FileUpload.tsx`, `components/shared/ScoreCard.tsx`
  - Pre-commit: `npx tsc --noEmit`

- [x] 4. 鍚庣鏂囦欢涓婁紶绔偣 + 瑙ｆ瀽鏈嶅姟锛坢ammoth + pdfjs-dist + DOMPurify锛?

  **What to do**:
  - 瀹夎渚濊禆锛歚pnpm add mammoth pdfjs-dist dompurify`锛堣嫢 Node 鐜闇€瑕?`jsdom` + `dompurify`锛屼娇鐢?`isomorphic-dompurify`锛?
  - 鍒涘缓 `server/resumeParser.js`锛?
    - `parseDocx(buffer)`: 浣跨敤 mammoth 灏?.docx 杞负 HTML锛岀敤 DOMPurify 娑堟瘨锛屽啀鎻愬彇缁撴瀯鍖栨暟鎹?
    - `parsePdf(buffer)`: 浣跨敤 pdfjs-dist 鎻愬彇鏂囨湰锛岄厤缃?CMAP 鏀寔涓枃
    - `parseResume(buffer, mimeType)`: 缁熶竴鍏ュ彛锛屾牴鎹?MIME 绫诲瀷鍒嗗彂
    - `validateFile(buffer, originalName)`: 楠岃瘉 magic bytes锛圥DF: %PDF, DOCX: PK ZIP锛? 鏂囦欢澶у皬闄愬埗 (10MB)
    - 瑙ｆ瀽瓒呮椂淇濇姢锛?0 绉?
    - 灏嗚В鏋愬悗鐨勭函鏂囨湰杞负缁撴瀯鍖?JSON锛堝熀浜庡父瑙佺畝鍘嗙粨鏋勫惎鍙戝紡鍒嗘锛?
  - 鍦?`server/server.js` 涓坊鍔犺矾鐢憋細
    - `POST /api/resume/upload` 鈥?鎺ユ敹鏂囦欢锛坢ulter 鍗曟枃浠讹級锛岃皟鐢?parseResume锛岃繑鍥炵粨鏋勫寲 JSON
  - 閿欒澶勭悊锛氭枃浠惰繃澶с€佹牸寮忎笉鏀寔銆佽В鏋愬け璐ャ€佽秴鏃剁瓑

  **Must NOT do**:
  - **涓嶄娇鐢?pdf-parse**锛堝畨鍏ㄦ紡娲烇級
  - **涓嶅湪涓荤嚎绋嬪悓姝ヨВ鏋愬ぇ鏂囦欢**
  - **涓嶇洿鎺ヨ繑鍥?mammoth 鍘熷 HTML**锛堝繀椤?DOMPurify 娑堟瘨锛?
  - **涓嶄俊浠绘枃浠舵墿灞曞悕**锛堥獙璇?magic bytes锛?
  - **涓嶆寔涔呭寲涓婁紶鏂囦欢**锛堣В鏋愬悗浠呬繚鐣欑粨鏋勫寲鏁版嵁锛?

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 娑夊強鏂囦欢瑙ｆ瀽銆佸畨鍏ㄩ槻鎶ゃ€佸搴撻泦鎴愶紝閫昏緫澶嶆潅
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `frontend-ui-ux`: 绾悗绔换鍔?

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1-3, 5-7)
  - **Blocks**: Tasks 14, 20
  - **Blocked By**: Task 1 (闇€瑕?ParsedResumeResult 绫诲瀷瀹氫箟)

  **References**:

  **Pattern References**:
  - `server/server.js:1-221` 鈥?Express 璺敱娉ㄥ唽鏂瑰紡銆乵ulter 閰嶇疆锛坄const upload = multer({ storage: multer.memoryStorage() })`锛夈€侀敊璇鐞嗕腑闂翠欢
  - `server/api.js:1-50` 鈥?璇锋眰澶勭悊鍑芥暟瀵煎嚭妯″紡銆乻ession 鑾峰彇鏂瑰紡

  **API/Type References**:
  - `types/resume.ts` (Task 1 output) 鈥?`ParsedResumeResult` 鎺ュ彛瀹氫箟

  **External References**:
  - mammoth.js 瀹樻柟鏂囨。: https://github.com/mwilliamson/mammoth.js 鈥?convertToHtml API
  - pdfjs-dist 瀹樻柟鏂囨。: https://github.com/nickolasg/pdfjs-serverless 鎴?Mozilla pdfjs-dist 鈥?getDocument + getTextContent API
  - DOMPurify: https://github.com/cure53/DOMPurify 鈥?sanitize() API

  **WHY Each Reference Matters**:
  - `server.js` 灞曠ず浜?multer 宸查厤缃殑鏂瑰紡鍜岃矾鐢辨敞鍐屾ā寮忥紝鏂扮鐐瑰繀椤诲尮閰?
  - mammoth 鐨?convertToHtml 杩斿洖鍚?`<script>` 鐨?HTML锛孌OMPurify 鏄繀闇€瀹夊叏灞?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: DOCX 涓婁紶瑙ｆ瀽锛圚appy Path锛?
    Tool: Bash (curl)
    Preconditions: 鏈嶅姟鍣ㄨ繍琛岋紝鍑嗗涓€涓祴璇?.docx 鏂囦欢
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/upload -F "file=@test-resume.docx" -H "X-Session-Id: test-session"
      2. 鏂█鍝嶅簲鐘舵€?200
      3. 鏂█鍝嶅簲浣撳寘鍚?`parsed` 瀛楁锛屼笖 `parsed.personalInfo` 闈炵┖
      4. 鏂█鍝嶅簲浣撲笉鍖呭惈 `<script>` 鏍囩锛圖OMPurify 宸叉秷姣掞級
    Expected Result: 200 + 缁撴瀯鍖?JSON 鏁版嵁
    Failure Indicators: 500 閿欒鎴栧搷搴斿寘鍚師濮?HTML 鏍囩
    Evidence: .sisyphus/evidence/task-4-docx-upload.json

  Scenario: PDF 涓婁紶瑙ｆ瀽锛堜腑鏂囧唴瀹癸級
    Tool: Bash (curl)
    Preconditions: 鍑嗗涓€涓寘鍚腑鏂囩殑娴嬭瘯 .pdf 鏂囦欢
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/upload -F "file=@test-resume-cn.pdf" -H "X-Session-Id: test-session"
      2. 鏂█鍝嶅簲鐘舵€?200
      3. 鏂█鍝嶅簲浣?parsed.rawText 鍖呭惈涓枃瀛楃锛堥潪涔辩爜锛?
    Expected Result: 涓枃鍐呭姝ｇ‘瑙ｆ瀽
    Failure Indicators: 涔辩爜鎴栫┖鏂囨湰
    Evidence: .sisyphus/evidence/task-4-pdf-chinese.json

  Scenario: 鏃犳晥鏂囦欢鎷掔粷
    Tool: Bash (curl)
    Preconditions: 鍑嗗涓€涓?.exe 鏂囦欢鏀瑰悕涓?.pdf
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/upload -F "file=@fake.pdf" -H "X-Session-Id: test-session"
      2. 鏂█鍝嶅簲鐘舵€?400
      3. 鏂█鍝嶅簲浣?error 鍖呭惈 "Invalid file type"
    Expected Result: 400 + 娓呮櫚閿欒淇℃伅
    Failure Indicators: 200 鎴愬姛鎴?500 鍐呴儴閿欒
    Evidence: .sisyphus/evidence/task-4-invalid-file.json

  Scenario: 鏂囦欢杩囧ぇ鎷掔粷
    Tool: Bash (curl)
    Preconditions: 鍑嗗涓€涓?>10MB 鐨勬枃浠?
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/upload -F "file=@large-file.pdf" -H "X-Session-Id: test-session"
      2. 鏂█鍝嶅簲鐘舵€?413 鎴?400
      3. 鏂█閿欒淇℃伅鍖呭惈 "too large" 鎴?"鏂囦欢杩囧ぇ"
    Expected Result: 鎷掔粷涓婁紶
    Failure Indicators: 鎺ュ彈涓婁紶鎴栨湇鍔″櫒宕╂簝
    Evidence: .sisyphus/evidence/task-4-large-file.json
  ```

  **Commit**: YES
  - Message: `feat(api): add file upload endpoint with mammoth + pdfjs-dist parsing`
  - Files: `server/resumeParser.js`, `server/server.js`, `package.json`
  - Pre-commit: `curl -s http://localhost:3001/api/resume/upload -F "file=@test.docx" | node -e "const d=require('fs').readFileSync('/dev/stdin','utf8');const j=JSON.parse(d);process.exit(j.parsed?0:1)"`

- [x] 5. 3 涓笓鐢?Agent Prompt锛堢敓鎴愬櫒/浼樺寲鍣?璇婃柇甯堬級

  **What to do**:
  - 淇敼 `server/agents.js`锛屾坊鍔?3 涓柊 agent prompt锛?
    - **resume_generator**: 瀵硅瘽寮忓紩瀵肩敓鎴愮畝鍘嗐€傞伒寰?Round 1-7 鎻愰棶绛栫暐锛堝熀纭€淇℃伅鈫掔洰鏍団啋鏁欒偛鈫掔粡鍘嗏啋椤圭洰鈫掓妧鑳解啋鏀跺熬锛夈€傚皢鐢ㄦ埛鍙ｈ鍖栨弿杩拌嚜鍔ㄧ敤 STAR/XYZ 閲嶅啓涓轰笓涓?Bullet Points銆傛牴鎹崗浣?鑷┚妯″紡鍐冲畾鏄惁灞曠ず鏀瑰啓缁撴灉绛夊緟纭銆傝緭鍑烘牸寮忎负缁撴瀯鍖?JSON锛堜笌 Task 1 绫诲瀷鍖归厤锛夈€?
    - **resume_optimizer**: 鎺ユ敹宸茶В鏋愮殑绠€鍘?JSON + 鍙€夌洰鏍?JD銆傛寜浜旂淮搴﹁瘎鍒嗕綋绯昏瘎浼般€傜敓鎴愭寜浼樺厛绾ф帓搴忕殑浼樺寲寤鸿鍒楄〃锛堥珮/涓?浣庯級銆傛瘡鏉″缓璁惈锛氬師鏂囥€佸缓璁慨鏀广€佹敼杩涘師鍥犮€傛牴鎹ā寮忓喅瀹氭槸鍚﹁嚜鍔ㄦ墽琛屼慨鏀广€?
    - **resume_diagnostician**: 鎺ユ敹绠€鍘?JSON + 鐩爣 JD 鏂囨湰銆傛墽琛岃仈鍚堝姣斿垎鏋愩€傝緭鍑虹粨鏋勫寲璇婃柇鏁版嵁锛堝尮閰嶅害鍒嗘暟銆佹妧鑳藉樊璺濆垪琛ㄣ€佺粡鍘嗗尮閰嶅害鏄犲皠锛夛紝渚涘墠绔彲瑙嗗寲缁勪欢娑堣垂銆?
  - 淇敼 `server/api.js`锛?
    - 涓轰笁涓柊 agent 娣诲姞 `getOptimalTemperature()` 鍜?`getOptimalMaxTokens()` 閰嶇疆
    - resume_generator: temp 0.7, maxTokens 4096锛堥渶瑕佸垱閫犳€ц〃杈撅級
    - resume_optimizer: temp 0.3, maxTokens 4096锛堥渶瑕佺簿纭慨鏀癸級
    - resume_diagnostician: temp 0.2, maxTokens 8192锛堥渶瑕佽灏藉垎鏋愶級
    - 鍦?`handleChatRequest()` 涓坊鍔犱笂涓嬫枃娉ㄥ叆閫昏緫锛氭敞鍏ュ綋鍓嶇畝鍘?JSON + 鐩爣 JD + 褰撳墠妯″紡

  **Must NOT do**:
  - 涓嶅垹闄ょ幇鏈?resume_coach prompt锛堜繚鎸佸悜鍚庡吋瀹癸級
  - Prompt 涓笉纭紪鐮?JSON 缁撴瀯锛堝紩鐢?schema 鎻忚堪鍗冲彲锛?
  - 涓嶅湪 prompt 涓斁 API key 鎴栨晱鎰熶俊鎭?

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: Prompt 宸ョ▼闇€瑕佺簿蹇冭璁★紝娑夊強澶氫釜鏂囦欢鍗忚皟淇敼
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1-4, 6-7)
  - **Blocks**: Tasks 10, 12, 16, 18, 21
  - **Blocked By**: Task 1 (闇€瑕?ResumeData 绫诲瀷缁撴瀯浣滀负 prompt 杈撳嚭鏍煎紡鍙傝€?

  **References**:

  **Pattern References**:
  - `server/agents.js:1-119` 鈥?鐜版湁 agent prompt 瀹氫箟妯″紡锛圓GENT_PROMPTS 瀵硅薄锛屾瘡涓?agent 涓€涓暱瀛楃涓?prompt锛?
  - `server/api.js:80-130` 鈥?getOptimalTemperature/getOptimalMaxTokens switch-case 妯″紡锛屼笂涓嬫枃娉ㄥ叆閫昏緫

  **API/Type References**:
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:9-19` 鈥?STAR/XYZ/CAR/CARS/ATS 鏂规硶璁虹煩闃碉紙prompt 涓渶寮曠敤锛?
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:46-56` 鈥?浜旂淮搴﹁瘎鍒嗘爣鍑嗗畾涔?
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:156-238` 鈥?AI 鐢熸垚鐨勫杞璇濇祦绋嬭璁?
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:285-307` 鈥?AI 浼樺寲鐨勯€愭潯寤鸿鏍煎紡
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:316-440` 鈥?AI 璇婃柇鐨勮緭鍏?杈撳嚭鏍煎紡

  **WHY Each Reference Matters**:
  - `agents.js` 鏄坊鍔犳柊 prompt 鐨勫敮涓€浣嶇疆锛屽繀椤婚伒寰幇鏈夋牸寮?
  - `api.js` 鐨勬俯搴﹀拰 token 閰嶇疆鐩存帴褰卞搷 AI 杈撳嚭璐ㄩ噺
  - 璁捐鏂囨。涓殑鏂规硶璁哄拰璇勫垎浣撶郴蹇呴』瀹屾暣宓屽叆 prompt

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 鐢熸垚鍣?Agent 鍝嶅簲楠岃瘉
    Tool: Bash (curl)
    Preconditions: 鏈嶅姟鍣ㄨ繍琛?
    Steps:
      1. curl -X POST http://localhost:3001/api/chat -H "Content-Type: application/json" -H "X-Session-Id: test" -d '{"agentId":"resume_generator","message":"浣犲ソ锛屾垜鎯冲垱寤轰竴浠界畝鍘?,"contextData":{}}'
      2. 璇诲彇 SSE 鍝嶅簲娴?
      3. 鏂█ AI 鍥炲鍖呭惈寮曞鎬ч棶棰橈紙濡傝闂鍚嶆垨鑱旂郴鏂瑰紡锛?
    Expected Result: AI 浠ュ紩瀵兼€ф彁闂紑濮嬪璇?
    Failure Indicators: AI 杩斿洖閫氱敤鍥炲鎴栭敊璇?
    Evidence: .sisyphus/evidence/task-5-generator-response.txt

  Scenario: 浼樺寲鍣?Agent 璇勫垎鍝嶅簲楠岃瘉
    Tool: Bash (curl)
    Preconditions: 鏈嶅姟鍣ㄨ繍琛?
    Steps:
      1. 鍙戦€佸寘鍚畝鍘?JSON 鐨?contextData 鍒?resume_optimizer agent
      2. 鏂█ AI 鍥炲鍖呭惈璇勫垎鏁版嵁鎴栬瘎浼扮粨鏋?
    Expected Result: AI 杩斿洖鍖呭惈璇勫垎缁村害鐨勫垎鏋?
    Failure Indicators: AI 涓嶈繑鍥炵粨鏋勫寲璇勪及
    Evidence: .sisyphus/evidence/task-5-optimizer-response.txt

  Scenario: 璇婃柇甯?Agent 瀵规瘮鍒嗘瀽楠岃瘉
    Tool: Bash (curl)
    Preconditions: 鏈嶅姟鍣ㄨ繍琛?
    Steps:
      1. 鍙戦€佺畝鍘?JSON + JD 鏂囨湰鍒?resume_diagnostician agent
      2. 鏂█ AI 鍥炲鍖呭惈鍖归厤搴﹀垎鏋愬拰宸窛璇嗗埆
    Expected Result: AI 杩斿洖缁撴瀯鍖栫殑鍖归厤鍒嗘瀽
    Failure Indicators: AI 蹇界暐 JD 鎴栦笉鍋氬姣?
    Evidence: .sisyphus/evidence/task-5-diagnostician-response.txt
  ```

  **Commit**: YES
  - Message: `feat(ai): add resume generator/optimizer/diagnostician agent prompts`
  - Files: `server/agents.js`, `server/api.js`
  - Pre-commit: `npx tsc --noEmit`

- [x] 6. React 绠€鍘嗘ā鏉跨郴缁燂紙4 濂楁ā鏉跨粍浠讹級

  **What to do**:
  - 鍒涘缓 `components/templates/` 鐩綍
  - 鍒涘缓 `components/templates/TemplateBase.tsx`: 閫氱敤妯℃澘鎺ュ彛鍜屾覆鏌撴鏋?
    - Props: `data: ResumeData`, `scale?`, `highlightSection?`锛堥珮浜渶杩戜慨鏀圭殑鍖哄煙锛?
    - 鎻愪緵 A4 绾稿紶瀹瑰櫒锛?10mm 脳 297mm锛夈€佺缉鏀俱€佹墦鍗版牱寮?
  - 鍒涘缓 4 濂楁ā鏉跨粍浠讹紝姣忓鎺ユ敹 `ResumeData` 娓叉煋涓?styled HTML锛?
    - `ClassicTemplate.tsx` 鈥?缁忓吀涓撲笟椋庢牸锛堝崟鏍忋€乀imes New Roman锛?
    - `ModernTemplate.tsx` 鈥?鐜颁唬绠€绾﹂鏍硷紙鍙岃壊璋冦€佹棤琛嚎瀛椾綋锛?
    - `TwoColumnTemplate.tsx` 鈥?鍙屾爮鍒涙剰椋庢牸锛堝乏渚ф爮鎶€鑳?鑱旂郴 + 鍙充晶涓讳綋锛?
    - `AcademicTemplate.tsx` 鈥?瀛︽湳鐮旂┒椋庢牸锛堥€傚悎瀛︽湳CV锛?
  - 鍒涘缓 `components/templates/index.ts` 瀵煎嚭妯℃澘娉ㄥ唽琛細
    - `TEMPLATE_REGISTRY: Record<TemplateId, { component, name, description, thumbnail }>`
  - 姣忎釜妯℃澘蹇呴』锛?
    - 绾?React + Tailwind锛堟棤澶栭儴 CSS 妗嗘灦锛?
    - 鍝嶅簲 `highlightSection` prop锛堥珮浜姩鏁堬級
    - 姝ｇ‘澶勭悊绌哄€?鍙€夊瓧娈?
    - 閫傞厤 A4 绾稿紶姣斾緥

  **Must NOT do**:
  - 涓嶄娇鐢?LaTeX 娓叉煋
  - 涓嶅紩鍏ュ閮ㄦā鏉垮紩鎿?
  - 姣忎釜妯℃澘涓嶈秴杩?300 琛?

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 妯℃澘璁捐闇€瑕佽瑙夋帓鐗堣兘鍔?
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: 绠€鍘嗘帓鐗堝拰瑙嗚璁捐

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1-5, 7)
  - **Blocks**: Tasks 9, 11
  - **Blocked By**: Task 1 (闇€瑕?ResumeData 绫诲瀷)

  **References**:

  **Pattern References**:
  - `components/ResumeEditor.tsx:50-200` 鈥?鐜版湁 A4 绾稿紶瀹瑰櫒瀹炵幇锛坰cale銆亃oom銆乸aper dimensions锛夛紝`parseLatexToData()` 灞曠ず浜嗙畝鍘嗘覆鏌撶殑 section 缁撴瀯
  - `tailwind.config.js` 鈥?瀛椾綋銆侀鑹层€佸姩鐢诲畾涔?

  **API/Type References**:
  - `types/resume.ts` (Task 1) 鈥?ResumeData, ResumeSection 鎺ュ彛
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:161-178` 鈥?妯℃澘椋庢牸鎻忚堪锛堢粡鍏镐笓涓氥€佺幇浠ｇ畝绾︺€佸弻鏍忓垱鎰忋€佸鏈爺绌讹級

  **WHY Each Reference Matters**:
  - `ResumeEditor.tsx` 灞曠ず浜?A4 绾稿紶娓叉煋鍜岀缉鏀剧殑瀹炵幇鏂瑰紡锛屾柊妯℃澘绯荤粺搴斿鐢ㄨ繖浜涙満鍒?
  - 璁捐鏂囨。绮剧‘瀹氫箟浜?4 绉嶆ā鏉块鏍煎悕绉板拰鐗瑰緛

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 妯℃澘娓叉煋瀹屾暣绠€鍘?
    Tool: Playwright
    Preconditions: 妯℃澘缁勪欢鍙覆鏌擄紝鍑嗗瀹屾暣 ResumeData mock 鏁版嵁
    Steps:
      1. 娓叉煋 ClassicTemplate 骞朵紶鍏ュ畬鏁?ResumeData
      2. 鏂█濮撳悕鏄剧ず鍦ㄩ〉闈㈤《閮?
      3. 鏂█鑷冲皯鏈変竴涓?"Experience" 鎴?"宸ヤ綔缁忓巻" section
      4. 鏂█ bullet points 姝ｇ‘娓叉煋
      5. 鎴浘瀵规瘮 A4 绾稿紶姣斾緥
    Expected Result: 瀹屾暣绠€鍘嗘纭覆鏌撳湪 A4 瀹瑰櫒涓?
    Failure Indicators: 鍐呭婧㈠嚭鎴栧竷灞€閿欎贡
    Evidence: .sisyphus/evidence/task-6-classic-template.png

  Scenario: 楂樹寒鍔ㄦ晥楠岃瘉
    Tool: Playwright
    Preconditions: 娓叉煋妯℃澘骞朵紶鍏?highlightSection="experience"
    Steps:
      1. 娓叉煋 ModernTemplate 骞惰 highlightSection="experience"
      2. 鏂█ experience section 鏈夐珮浜牱寮忥紙濡傝儗鏅壊鎴栬竟妗嗭級
      3. 绛夊緟 2 绉?
      4. 鏂█楂樹寒鏁堟灉宸叉秷閫€锛坱ransition 缁撴潫锛?
    Expected Result: 楂樹寒鏁堟灉鍑虹幇骞惰嚜鐒舵秷閫€
    Failure Indicators: 鏃犻珮浜垨楂樹寒涓嶆秷閫€
    Evidence: .sisyphus/evidence/task-6-highlight.png

  Scenario: 绌烘暟鎹紭闆呭鐞?
    Tool: Playwright
    Preconditions: 浼犲叆 ResumeData 浠呭惈 personalInfo锛屽叾浠?sections 涓虹┖鏁扮粍
    Steps:
      1. 娓叉煋 TwoColumnTemplate 浼犲叆鏈€灏忔暟鎹?
      2. 鏂█椤甸潰涓嶆姤閿?
      3. 鏂█濮撳悕姝ｅ父鏄剧ず
      4. 鏂█绌?sections 涓嶆覆鏌擄紙鎴栨樉绀哄崰浣嶆彁绀猴級
    Expected Result: 鏃犳姤閿欙紝浼橀泤闄嶇骇
    Failure Indicators: React 鎶ラ敊鎴栫┖鐧介〉闈?
    Evidence: .sisyphus/evidence/task-6-empty-data.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add React resume template system (4 templates)`
  - Files: `components/templates/TemplateBase.tsx`, `components/templates/ClassicTemplate.tsx`, `components/templates/ModernTemplate.tsx`, `components/templates/TwoColumnTemplate.tsx`, `components/templates/AcademicTemplate.tsx`, `components/templates/index.ts`
  - Pre-commit: `npx tsc --noEmit`

- [x] 7. 鍗忎綔/鑷┚妯″紡鐘舵€佺鐞?+ ChatPanel 鎵╁睍

  **What to do**:
  - 鍦?`services/llmService.ts` 涓坊鍔犳ā寮忕姸鎬佺鐞嗭細
    - `getResumeMode(): ResumeMode` 鈥?浠?agentState 璇诲彇褰撳墠妯″紡
    - `setResumeMode(mode: ResumeMode)` 鈥?鎸佷箙鍖栧埌 agentState
    - `getConsecutiveAccepts(): number` 鈥?璇诲彇杩炵画鍚屾剰璁℃暟
    - `incrementConsecutiveAccepts()` / `resetConsecutiveAccepts()`
    - `getSmartSwitchDismissals(): number` 鈥?鏅鸿兘鎺ㄨ崘琚嫆缁濇鏁?
    - `dismissSmartSwitch()` 鈥?澧炲姞鎷掔粷娆℃暟
  - 鎵╁睍 `components/ChatPanel.tsx` 浠ユ敮鎸佹ā寮忕郴缁燂細
    - 鏂板 `mode` prop锛圧esumeMode锛?
    - 鏂板 `onModeChange` prop
    - 鍦ㄨ嚜椹炬ā寮忎笅锛孉I 娑堟伅姘旀场娣诲姞娓愬彉鑹茶竟妗嗭紙瑙嗚鏆楃ず锛?
    - 涓烘秷鎭粍浠舵坊鍔?`autoApplied` 鏍囪锛堣嚜椹炬ā寮忔爣璁帮級
  - 鎵╁睍娑堟伅绫诲瀷 `ChatMessage`锛?
    - 娣诲姞 `suggestion?: { original, rewritten, accepted? }` 瀛楁
    - 娣诲姞 `autoApplied?: boolean` 瀛楁

  **Must NOT do**:
  - 涓嶅紩鍏ュ閮ㄧ姸鎬佺鐞嗗簱锛堜繚鎸?localStorage 妯″紡锛?
  - 涓嶄慨鏀?ChatPanel 鐨勯€氱敤鍔熻兘锛堝彧娣诲姞妯″紡鐩稿叧鐨?optional props锛?
  - 涓嶅疄鐜?Toggle UI锛堥偅鏄?Task 17锛?

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 鐘舵€佺鐞嗛€昏緫 + ChatPanel 缁勪欢鎵╁睍锛屾秹鍙婃暟鎹祦璁捐
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1-6)
  - **Blocks**: Tasks 16, 17, 18, 19
  - **Blocked By**: Task 1 (闇€瑕?ResumeMode 绫诲瀷)

  **References**:

  **Pattern References**:
  - `services/llmService.ts:350-407` 鈥?saveAgentState/loadAgentState 妯″紡锛宑lientMemory 瀵硅薄缁撴瀯
  - `components/ChatPanel.tsx:1-469` 鈥?娑堟伅娓叉煋銆乸rops 鎺ュ彛銆佹牱寮忔ā寮?

  **API/Type References**:
  - `types/resume.ts` (Task 1) 鈥?ResumeMode 绫诲瀷瀹氫箟
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:109-149` 鈥?鍙屾ā寮忎氦浜掕鍒欍€佹櫤鑳芥帹鑽愯Е鍙戞潯浠?

  **WHY Each Reference Matters**:
  - `llmService.ts` 鐨?agentState 鏄ā寮忔寔涔呭寲鐨勫敮涓€鏈哄埗锛屽繀椤婚伒寰幇鏈変繚瀛?鍔犺浇妯″紡
  - ChatPanel 鐨?props 鎵╁睍蹇呴』鍚戝悗鍏煎锛堜笉褰卞搷鍏朵粬妯″潡浣跨敤 ChatPanel锛?
  - 璁捐鏂囨。绮剧‘瀹氫箟浜嗘ā寮忔帹鑽愮殑瑙﹀彂鏉′欢锛?娆?5娆?鏈€澶?娆?鎷掔粷2娆″仠姝級

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 妯″紡鐘舵€佹寔涔呭寲
    Tool: Bash (node)
    Preconditions: llmService 妯″潡鍙鍏?
    Steps:
      1. 璋冪敤 setResumeMode('autopilot')
      2. 璋冪敤 getResumeMode()
      3. 鏂█杩斿洖 'autopilot'
      4. 妯℃嫙椤甸潰鍒锋柊锛堥噸鏂板姞杞?agentState锛?
      5. 鍐嶆璋冪敤 getResumeMode()
      6. 鏂█浠嶇劧杩斿洖 'autopilot'
    Expected Result: 妯″紡璺ㄤ細璇濇寔涔呭寲
    Failure Indicators: 鍒锋柊鍚庢ā寮忛噸缃?
    Evidence: .sisyphus/evidence/task-7-mode-persistence.txt

  Scenario: 杩炵画鍚屾剰璁℃暟
    Tool: Bash (node)
    Preconditions: llmService 妯″潡鍙鍏?
    Steps:
      1. resetConsecutiveAccepts()
      2. incrementConsecutiveAccepts() 脳 3
      3. 鏂█ getConsecutiveAccepts() === 3
      4. resetConsecutiveAccepts()
      5. 鏂█ getConsecutiveAccepts() === 0
    Expected Result: 璁℃暟姝ｇ‘绱姞鍜岄噸缃?
    Failure Indicators: 璁℃暟涓嶅噯纭?
    Evidence: .sisyphus/evidence/task-7-accept-counter.txt
  ```

  **Commit**: YES
  - Message: `feat(resume): add co-pilot/auto-pilot mode state management and ChatPanel extensions`
  - Files: `services/llmService.ts`, `components/ChatPanel.tsx`, `types.ts`
  - Pre-commit: `npx tsc --noEmit`

### Wave 2 鈥?Phase 1 MVP (AI 绠€鍘嗙敓鎴?

- [x] 8. 涓夐€変竴鍗＄墖寮忓叆鍙ｉ〉锛堝畬鏁?UI + 鍔ㄦ晥锛?

  **What to do**:
  - 瀹屽杽 `pages/ResumeEntryPage.tsx`锛圱ask 2 楠ㄦ灦鍩虹涓婏級锛?
    - 鏍囬鍖哄煙锛?娆㈣繋鏉ュ埌 AI 绠€鍘嗗伐鍧? + 鍓爣棰?
    - 3 寮犲姛鑳藉崱鐗囷紙AI 绠€鍘嗙敓鎴?/ AI 绠€鍘嗕紭鍖?/ AI 绠€鍘嗚瘖鏂級
    - 姣忓紶鍗＄墖鍖呭惈锛歟moji 鍥炬爣銆佸姛鑳藉悕绉般€佺畝鐭弿杩帮紙1-2 鍙ヨ瘽锛夈€侀€傜敤浜虹兢璇存槑銆丆TA 鎸夐挳
    - 鍗＄墖 Hover 鍔ㄦ晥锛氳交寰笂娴紙translateY -4px锛? 闃村奖澧炲己
    - 姣忓紶鍗＄墖鐢ㄤ笉鍚屽己璋冭壊鍖哄垎浣嗕繚鎸佹暣浣撶粺涓€
    - 搴曢儴"鏅鸿兘鎺ㄨ崘"鍏ュ彛锛氳緭鍏ユ弿杩帮紝AI 鎺ㄨ崘閫傚悎鐨勫姛鑳?
    - 鐐瑰嚮鍗＄墖鎴?CTA 鈫?navigate 鍒板搴斿瓙璺敱
  - 鍝嶅簲寮忚璁★細
    - Desktop: 3 鍒楀苟鎺?
    - Tablet: 2+1 鎺掑垪
    - Mobile: 鍗曞垪鍫嗗彔
  - 閬靛惊鐜版湁鏆楄壊涓婚椋庢牸

  **Must NOT do**:
  - 鏅鸿兘鎺ㄨ崘鍏ュ彛鍙仛 UI锛屼笉瀹炵幇 AI 鎺ㄨ崘閫昏緫锛堢暀缁欏悗缁凯浠ｏ級
  - 涓嶅仛澶嶆潅鍔ㄧ敾锛堜繚鎸?Tailwind transition 绾у埆锛?

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 绾?UI 缁勪欢锛岄渶瑕佺簿蹇冭璁″崱鐗囧竷灞€鍜屽姩鏁?
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 9-13)
  - **Blocks**: 鈥?
  - **Blocked By**: Tasks 2, 3

  **References**:
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:64-101` 鈥?鍏ュ彛椤?ASCII wireframe銆佷氦浜掔粏鑺傘€佺敤鎴峰績鏅烘ā鍨?
  - `pages/JobsPage.tsx` 鈥?JobCard 缁勪欢浣滀负鍗＄墖妯″紡鍙傝€冿紙rounded-xl, hover effects锛?
  - `App.tsx:100-140` 鈥?SidebarItem 缁勪欢鏍峰紡妯″紡
  - `components/shared/` (Task 3) 鈥?鍙兘澶嶇敤鐨勫叡浜粍浠?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 鍏ュ彛椤靛畬鏁存覆鏌?
    Tool: Playwright
    Preconditions: 寮€鍙戞湇鍔″櫒杩愯
    Steps:
      1. 鎵撳紑 http://localhost:5173/#/resume
      2. 鏂█椤甸潰鏍囬鍖呭惈 "绠€鍘嗗伐鍧? 鎴?"AI 绠€鍘?
      3. 鏂█瀛樺湪 3 涓姛鑳藉崱鐗囷紙閫夋嫨鍣? [data-testid="entry-card"]锛?
      4. 鏂█绗竴寮犲崱鐗囧寘鍚?"浠庨浂寮€濮? 鎴?"绠€鍘嗙敓鎴?
      5. 鏂█绗簩寮犲崱鐗囧寘鍚?"绮惧噯浼樺寲" 鎴?"绠€鍘嗕紭鍖?
      6. 鏂█绗笁寮犲崱鐗囧寘鍚?"鍏ㄩ潰璇婃柇" 鎴?"绠€鍘嗚瘖鏂?
    Expected Result: 3 寮犲崱鐗囨纭覆鏌?
    Failure Indicators: 缂哄皯鍗＄墖鎴栨枃妗堥敊璇?
    Evidence: .sisyphus/evidence/task-8-entry-page.png

  Scenario: 鍗＄墖瀵艰埅鍔熻兘
    Tool: Playwright
    Steps:
      1. 鐐瑰嚮 "AI 绠€鍘嗙敓鎴? 鍗＄墖
      2. 鏂█ URL 鍙樹负 /#/resume/generate
      3. 娴忚鍣ㄥ悗閫€
      4. 鐐瑰嚮 "AI 绠€鍘嗕紭鍖? 鍗＄墖
      5. 鏂█ URL 鍙樹负 /#/resume/optimize
    Expected Result: 鍗＄墖鐐瑰嚮姝ｇ‘瀵艰埅
    Evidence: .sisyphus/evidence/task-8-navigation.png

  Scenario: 绉诲姩绔搷搴斿紡
    Tool: Playwright
    Steps:
      1. 璁剧疆 viewport 涓?375脳812 (iPhone)
      2. 鎵撳紑鍏ュ彛椤?
      3. 鏂█ 3 寮犲崱鐗囧瀭鐩村爢鍙狅紙闈炴按骞虫帓鍒楋級
    Expected Result: 绉诲姩绔崟鍒楀竷灞€
    Evidence: .sisyphus/evidence/task-8-mobile.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add card-based entry selection page with hover effects`
  - Files: `pages/ResumeEntryPage.tsx`

- [x] 9. 妯℃澘閫夋嫨鍣ㄧ粍浠?

  **What to do**:
  - 鍒涘缓 `components/TemplateSelector.tsx`锛?
    - 缃戞牸灞曠ず 4 濂楁ā鏉跨缉鐣ュ浘棰勮
    - 姣忎釜妯℃澘鍗＄墖锛氱缉鐣ュ浘锛堝皬灏哄鐪熷疄娓叉煋锛夈€佹ā鏉垮悕绉般€佺畝鐭弿杩?
    - 鐐瑰嚮鏀惧ぇ棰勮锛堟ā鎬佹垨渚ц竟灞曞紑锛?
    - 閫変腑鐘舵€侀珮浜紙钃濊壊杈规 + 瀵瑰嬀鍥炬爣锛?
    - Props: `templates: TemplateRegistryEntry[]`, `selected: TemplateId`, `onSelect: (id) => void`
  - 闆嗘垚鍒?`pages/ResumeGeneratePage.tsx`锛?
    - 鐢熸垚娴佺▼绗竴姝ユ樉绀烘ā鏉块€夋嫨鍣?
    - 閫夋嫨鍚庡彸渚у垏鎹负璇ユā鏉跨殑绌虹櫧缁撴瀯棰勮
    - 鍙悗鏈熷垏鎹㈡ā鏉?

  **Must NOT do**:
  - 涓嶅仛妯℃澘鑷畾涔夌紪杈戝櫒锛圥hase 4 scope锛?
  - 缂╃暐鍥句笉鍋氭埅鍥撅紝鐩存帴鐢ㄥ皬灏哄娓叉煋锛坰cale: 0.3锛?

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 8, 10-13)
  - **Blocks**: Task 10
  - **Blocked By**: Tasks 3, 6

  **References**:
  - `components/templates/index.ts` (Task 6) 鈥?TEMPLATE_REGISTRY 瀵煎嚭
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:161-184` 鈥?妯℃澘閫夋嫨 wireframe
  - `components/ResumeEditor.tsx:200-250` 鈥?鐜版湁 A4 绾稿紶缂╂斁瀹炵幇

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 妯℃澘閫夋嫨鍣ㄦ覆鏌?
    Tool: Playwright
    Steps:
      1. 瀵艰埅鍒?/#/resume/generate
      2. 鏂█鏄剧ず 4 涓ā鏉跨缉鐣ュ浘
      3. 鏂█姣忎釜缂╃暐鍥炬湁鍚嶇О鏍囩
    Expected Result: 4 濂楁ā鏉挎纭睍绀?
    Evidence: .sisyphus/evidence/task-9-selector.png

  Scenario: 閫夋嫨妯℃澘
    Tool: Playwright
    Steps:
      1. 鐐瑰嚮 "鐜颁唬绠€绾? 妯℃澘
      2. 鏂█璇ュ崱鐗囨湁閫変腑鎬侊紙钃濊壊杈规锛?
      3. 鏂█鍙充晶棰勮鍖烘洿鏂颁负 ModernTemplate 绌虹櫧缁撴瀯
    Expected Result: 閫変腑鎬佹纭紝鍙充晶棰勮鏇存柊
    Evidence: .sisyphus/evidence/task-9-select.png
  ```

  **Commit**: YES (groups with Task 10)
  - Message: `feat(resume): add template selector with preview`
  - Files: `components/TemplateSelector.tsx`, `pages/ResumeGeneratePage.tsx`

- [x] 10. 瀵硅瘽寮忎俊鎭敹闆嗗紩鎿庯紙澶氳疆鍔ㄦ€佹彁闂級

  **What to do**:
  - 瀹屽杽 `pages/ResumeGeneratePage.tsx` 鐨勬牳蹇冨璇濋€昏緫锛?
    - 瀵硅瘽娴佺▼绠＄悊鍣細璺熻釜褰撳墠鏀堕泦闃舵锛圧ound 1-7锛?
    - Round 1: 鍩虹淇℃伅锛堝鍚嶃€佽仈绯绘柟寮忋€侀偖绠憋級鈫?鏇存柊 personalInfo
    - Round 2: 鐩爣瀹氫綅锛堢洰鏍囧矖浣嶃€佹湡鏈涜涓氾級鈫?鏇存柊 meta.targetPosition
    - Round 3: 鏁欒偛鑳屾櫙 鈫?鏇存柊 sections[education]
    - Round 4: 宸ヤ綔/瀹炰範缁忓巻锛堟牳蹇冨杞級鈫?AI 杩介棶缁嗚妭 鈫?STAR/XYZ 閲嶅啓 鈫?鏇存柊 sections[experience]
    - Round 5: 椤圭洰缁忓巻 鈫?绫讳技 Round 4
    - Round 6: 鎶€鑳芥竻鍗?鈫?AI 鑷姩鎻愬彇 + 鐢ㄦ埛琛ュ厖
    - Round 7: 鏀跺熬锛堣嚜鎴戣瘎浠枫€佽幏濂栥€佸織鎰胯€咃級鈫?鐢熸垚 Professional Summary 鈫?鏈€缁?ATS 妫€鏌?
  - 姣忚疆鍥炲鍚庯細
    - 鏇存柊 ResumeData JSON
    - 鍙充晶绠€鍘嗗疄鏃舵洿鏂板搴斿尯鍩?
    - 瀵瑰簲鍖哄煙鐭殏楂樹寒鍔ㄦ晥锛堥€氳繃 highlightSection prop锛?
  - AI 娑堟伅涓祵鍏ュ揩鎹锋搷浣滄寜閽細
    - "鎴戞病鏈夊疄涔犵粡鍘? 鈫?璺宠繃骞惰皟鏁寸瓥鐣?
    - "鎴戣繕鏈夋洿澶氱粡鍘? 鈫?缁х画杩介棶
  - 杩涘害鎸囩ず鍣細鏄剧ず褰撳墠瀹屾垚闃舵锛堝姝ラ鐐癸級
  - 鍗忎綔妯″紡涓嬶細STAR/XYZ 鏀瑰啓鍚庡睍绀哄姣?鈫?鐢ㄦ埛纭/淇敼
  - 鑷┚妯″紡涓嬶細鐩存帴鏇存柊绠€鍘?

  **Must NOT do**:
  - 涓嶅仛绾挎€ц〃鍗曪紙蹇呴』鏄璇濆紡锛?
  - 涓嶇‖缂栫爜鎻愰棶鍐呭锛堢敱 AI agent prompt 椹卞姩锛?
  - 杩涘害鎸囩ず鍣ㄤ笉鍋氬お澶嶆潅锛堢畝鍗曟楠ょ偣鍗冲彲锛?

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 鏍稿績涓氬姟閫昏緫锛屾秹鍙婂杞璇濈姸鎬佺鐞嗐€佸疄鏃舵暟鎹洿鏂般€佹ā寮忓垏鎹?
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 8, 9, 11-13)
  - **Blocks**: 鈥?
  - **Blocked By**: Tasks 5, 9

  **References**:
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:186-238` 鈥?瀹屾暣鐨?Round 1-7 瀵硅瘽娴佺▼璁捐
  - `pages/ResumePage.tsx:1-159` 鈥?鐜版湁娑堟伅澶勭悊妯″紡锛坔andleSendMessage, setMessages, streaming锛?
  - `services/llmService.ts:100-200` 鈥?sendMessageToBackend 娴佸紡澶勭悊妯″紡
  - `components/ChatPanel.tsx:300-400` 鈥?suggestions 蹇嵎鎸夐挳娓叉煋鏂瑰紡

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 瀹屾暣鐢熸垚娴佺▼
    Tool: Playwright
    Steps:
      1. 瀵艰埅鍒?/#/resume/generate
      2. 閫夋嫨涓€涓ā鏉?
      3. AI 鍙戝嚭绗竴涓棶棰橈紙鍩虹淇℃伅锛?
      4. 杈撳叆 "寮犱笁锛岄偖绠?zhangsan@example.com锛屾墜鏈?13800138000"
      5. 鏂█鍙充晶绠€鍘嗛瑙堟洿鏂颁簡濮撳悕鍜岃仈绯绘柟寮?
      6. AI 缁х画璇㈤棶鐩爣宀椾綅
      7. 杈撳叆 "鍓嶇寮€鍙戝伐绋嬪笀"
      8. 鏂█鍙充晶绠€鍘嗘垨鏍囩鏇存柊浜嗙洰鏍囧矖浣嶄俊鎭?
    Expected Result: 瀵硅瘽鎺ㄨ繘锛岀畝鍘嗗疄鏃舵洿鏂?
    Failure Indicators: 绠€鍘嗕笉鏇存柊鎴?AI 涓嶆帹杩涘埌涓嬩竴杞?
    Evidence: .sisyphus/evidence/task-10-generation-flow.png

  Scenario: 璺宠繃鎸夐挳鍔熻兘
    Tool: Playwright
    Steps:
      1. 杩涘叆瀵硅瘽娴佺▼鍒?Round 4锛堝伐浣滅粡鍘嗭級
      2. 鏂█鏄剧ず璺宠繃閫夐」鎸夐挳
      3. 鐐瑰嚮 "鎴戞病鏈夊疄涔犵粡鍘? 鎸夐挳
      4. 鏂█ AI 璋冩暣绛栫暐缁х画涓嬩竴涓瘽棰?
    Expected Result: 璺宠繃姝ｇ‘宸ヤ綔锛屾祦绋嬬户缁?
    Evidence: .sisyphus/evidence/task-10-skip-button.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add conversational info collection engine with multi-round dialog`
  - Files: `pages/ResumeGeneratePage.tsx`

- [x] 11. 瀹炴椂绠€鍘嗘覆鏌撳櫒锛圝SON鈫掓ā鏉库啋棰勮锛?

  **What to do**:
  - 鍒涘缓 `components/ResumePreview.tsx`锛?
    - 鎺ユ敹 `ResumeData` + `templateId` 鈫?浠?TEMPLATE_REGISTRY 鑾峰彇妯℃澘缁勪欢 鈫?娓叉煋
    - 鏀寔缂╂斁锛圕trl+婊氳疆锛夊拰鎷栨嫿骞崇Щ锛堝鐢?ResumeEditor 鐨勪氦浜掗€昏緫锛?
    - `highlightSection` prop 鐢ㄤ簬楂樹寒鏈€杩戜慨鏀圭殑鍖哄煙锛圕SS transition + 鑳屾櫙鑹查棯鐑侊級
    - A4 绾稿紶瀹瑰櫒锛岀缉鏀炬瘮渚嬭嚜閫傚簲瀹瑰櫒瀹藉害
    - 鏀寔"妯℃澘鍒囨崲"锛氭洿鏀?templateId 瀹炴椂鍒囨崲妯℃澘
  - 闆嗘垚鍒?ResumeGeneratePage锛?
    - 浣滀负 ChatPanel 鐨?`rightContent`
    - 姣忔 ResumeData 鏇存柊 鈫?閲嶆柊娓叉煋 鈫?楂樹寒鏇存柊鍖哄煙
  - 绉诲姩绔細閫氳繃 mobileTabs 鍒囨崲鍒伴瑙?tab

  **Must NOT do**:
  - 涓嶄娇鐢?LaTeX 娓叉煋锛堢函 React 妯℃澘娓叉煋锛?
  - 涓嶅湪棰勮缁勪欢涓仛缂栬緫鍔熻兘锛堝彧璇婚瑙堬紝缂栬緫閫氳繃瀵硅瘽瀹屾垚锛?

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 闇€瑕佸鐢ㄧ幇鏈夌缉鏀?鎷栨嫿閫昏緫 + 鏂板楂樹寒鏈哄埗 + 妯℃澘鍔ㄦ€佸姞杞?
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 8-10, 12-13)
  - **Blocks**: Task 13
  - **Blocked By**: Tasks 1, 6

  **References**:
  - `components/ResumeEditor.tsx:100-360` 鈥?鐜版湁缂╂斁/鎷栨嫿/A4 绾稿紶瀹炵幇锛坺oom, pan, containerRef, wheelHandler, mouseMove handler锛?
  - `components/templates/` (Task 6) 鈥?TEMPLATE_REGISTRY, TemplateBase

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: JSON 鏁版嵁瀹炴椂娓叉煋
    Tool: Playwright
    Steps:
      1. 娓叉煋 ResumePreview 浼犲叆瀹屾暣 ResumeData + templateId="classic"
      2. 鏂█绠€鍘嗗唴瀹规纭樉绀猴紙濮撳悕銆佺粡鍘嗙瓑锛?
      3. 鏇存柊 ResumeData锛堟坊鍔犱竴鏉＄粡鍘嗭級
      4. 鏂█鏂扮粡鍘嗗湪棰勮涓嚭鐜?
      5. 鏂█鏂板尯鍩熸湁楂樹寒闂儊鏁堟灉
    Expected Result: 鏁版嵁鍙樻洿瀹炴椂鍙嶆槧鍦ㄩ瑙堜腑
    Evidence: .sisyphus/evidence/task-11-live-render.png

  Scenario: 妯℃澘鍒囨崲
    Tool: Playwright
    Steps:
      1. 娓叉煋 ResumePreview 鐢?templateId="classic"
      2. 鍒囨崲 templateId 涓?"modern"
      3. 鏂█甯冨眬鍙樺寲锛堝瀛椾綋銆侀鑹叉柟妗堟敼鍙橈級
      4. 鏂█鏁版嵁鍐呭涓嶅彉
    Expected Result: 妯℃澘鍒囨崲涓嶄涪澶辨暟鎹?
    Evidence: .sisyphus/evidence/task-11-template-switch.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add real-time resume preview renderer`
  - Files: `components/ResumePreview.tsx`

- [x] 12. STAR/XYZ 鑷姩閲嶅啓 + 鍩虹 ATS 璇勫垎寮曟搸

  **What to do**:
  - 鍒涘缓 `server/scoringEngine.js`锛?
    - **ATS 璇勫垎妯″潡** (25%): 妫€鏌ユ牸寮忓悎瑙勫害锛堟爣鍑嗙珷鑺傛爣棰樸€佹棩鏈熸牸寮忕粺涓€銆佸己鍔ㄨ瘝寮€澶达級銆佸叧閿瘝瑕嗙洊鐜囷紙涓庣洰鏍?JD 瀵规瘮锛孴F-IDF 鍖归厤锛?
    - **鍐呭褰卞搷鍔涜瘎鍒?* (25%): STAR/XYZ 浣跨敤鐜囥€侀噺鍖栨暟鎹瘮渚嬨€佸己鍔ㄨ瘝浣跨敤鐜?
    - **宀椾綅鍖归厤搴﹁瘎鍒?* (20%): 鎶€鑳藉叧閿瘝鍖归厤銆佺粡楠屽勾闄愬尮閰嶃€佽祫璐ㄥ尮閰?
    - **缁撴瀯涓庢帓鐗堣瘎鍒?* (15%): 绔犺妭瀹屾暣鎬с€佷俊鎭眰娆℃竻鏅板害銆侀暱搴﹀悎鐞嗘€?
    - **璇█璐ㄩ噺璇勫垎** (15%): 璇硶锛堝熀纭€瑙勫垯锛夈€佺畝娲佸害锛堝崟鍙ラ暱搴︼級銆佹棤鍐椾綑璇嶆娴?
    - `scoreResume(resumeData, targetJD?)`: 杩斿洖 ResumeScore
  - 娣诲姞 API 绔偣 `POST /api/resume/score`锛?
    - 鎺ユ敹 resumeData JSON + 鍙€?JD 鏂囨湰
    - 璋冪敤 scoringEngine 杩斿洖璇勫垎缁撴灉
  - 鍦?`server/agents.js` 鐨?resume_generator prompt 涓己鍖?STAR/XYZ 閲嶅啓鎸囦护锛?
    - 鏄庣‘ XYZ 鏍煎紡锛?Accomplished [X] as measured by [Y], by doing [Z]"
    - 鏄庣‘寮哄姩璇嶅垪琛細Led, Developed, Optimized, Launched, Achieved, Reduced, Increased
    - 瑕佹眰 AI 鍦ㄥ洖澶嶄腑杩斿洖 `<rewrite>` 鏍囪瀵规瘮鍘熸枃鍜屾敼鍐欑増

  **Must NOT do**:
  - 璇勫垎涓嶅０绉版槸鐪熷疄 ATS 绯荤粺鍒嗘暟锛堟槑纭槸浼扮畻锛?
  - 涓嶅仛澶嶆潅 NLP锛堝熀浜庤鍒欏拰鍏抽敭璇嶅尮閰嶅嵆鍙級
  - TF-IDF 鐢ㄧ畝鍗曞疄鐜帮紝涓嶅紩鍏?NLP 搴?

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 璇勫垎绠楁硶璁捐锛岄渶瑕佺悊瑙ｆ柟娉曡骞跺疄鐜板缁村害璇勪及閫昏緫
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 8-11, 13)
  - **Blocks**: Tasks 15, 16
  - **Blocked By**: Tasks 1, 5

  **References**:
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:9-56` 鈥?鏂规硶璁虹煩闃?+ 璇勫垎浣撶郴瀹屾暣瀹氫箟
  - `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md:26-44` 鈥?ATS 鍚堣鏍囧噯锛堟牸寮?鍏抽敭璇?鍐呭锛?
  - `server/agents.js:30-60` 鈥?鐜版湁 resume_coach prompt 涓殑 STAR/XYZ 鎻愬強鏂瑰紡
  - `types/resume.ts` (Task 1) 鈥?ResumeScore 鎺ュ彛

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 璇勫垎 API 杩斿洖瀹屾暣浜旂淮搴﹁瘎鍒?
    Tool: Bash (curl)
    Steps:
      1. POST /api/resume/score 鍙戦€佷竴浠藉畬鏁?ResumeData JSON
      2. 鏂█鍝嶅簲 200
      3. 鏂█鍝嶅簲鍖呭惈 ats, content, jobMatch, structure, language, overall 瀛楁
      4. 鏂█姣忎釜缁村害鍒嗘暟鍦?0-100 涔嬮棿
      5. 鏂█ overall 绾︾瓑浜庡姞鏉冨钩鍧?
    Expected Result: 浜旂淮搴﹁瘎鍒嗗叏閮ㄨ繑鍥炰笖鍚堢悊
    Evidence: .sisyphus/evidence/task-12-scoring.json

  Scenario: JD 鍖归厤搴﹁瘎鍒嗗彉鍖?
    Tool: Bash (curl)
    Steps:
      1. POST /api/resume/score 鍙戦€佺畝鍘嗭紙鍓嶇寮€鍙戠粡鍘嗭級+ JD锛堝墠绔矖浣嶏級
      2. 璁板綍 jobMatch 鍒嗘暟 A
      3. POST /api/resume/score 鍙戦€佺浉鍚岀畝鍘?+ JD锛堝悗绔矖浣嶏級
      4. 璁板綍 jobMatch 鍒嗘暟 B
      5. 鏂█ A > B锛堝尮閰嶅害搴旈珮浜庝笉鍖归厤鐨勶級
    Expected Result: 鍖归厤鐨?JD 璇勫垎鏇撮珮
    Evidence: .sisyphus/evidence/task-12-jd-match.json
  ```

  **Commit**: YES
  - Message: `feat(resume): add STAR/XYZ rewriting engine and 5-dimension ATS scoring`
  - Files: `server/scoringEngine.js`, `server/server.js`, `server/agents.js`

- [x] 13. 绠€鍘嗗鍑烘湇鍔★紙PDF + DOCX锛?

  **What to do**:
  - 鍒涘缓 `services/exportService.ts`锛?
    - `exportToPdf(resumeData, templateId)`: 灏?ResumePreview 娓叉煋涓?PDF
      - 浣跨敤鐜版湁 html2pdf.js CDN 鏂瑰紡锛堝鐢?ResumeEditor 鐨勫鍑洪€昏緫锛?
      - 鏀逛负娓叉煋 React 妯℃澘鑰岄潪 LaTeX HTML
    - `exportToDocx(resumeData)`: 灏?ResumeData JSON 杞负 .docx 鏂囦欢
      - 瀹夎 `docx` 搴擄紙`pnpm add docx`锛?
      - 鐢?docx 搴撶殑 API 鐢熸垚鏍煎紡鍖?Word 鏂囨。
    - 涓ょ瀵煎嚭閮界敓鎴愭枃浠跺悕锛歚{name}_resume_{date}.{ext}`
  - 鍦?ResumePreview 鎴栧伐鍏锋爮涓坊鍔犲鍑烘寜閽紙馃摜 PDF / 馃摜 DOCX锛?
  - 瀵煎嚭鏃舵樉绀哄姞杞界姸鎬?

  **Must NOT do**:
  - PDF 瀵煎嚭涓嶄娇鐢ㄥ悗绔紙缁х画鐢ㄥ墠绔?html2pdf CDN锛?
  - DOCX 瀵煎嚭涓嶈拷姹備笌 Word 瀹屽叏涓€鑷达紙缁撴瀯姝ｇ‘鍗冲彲锛?

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 娑夊強涓ょ瀵煎嚭鏍煎紡锛岄渶瑕?html2pdf 鍜?docx 搴撶殑浣跨敤
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 8-12)
  - **Blocks**: Task 26
  - **Blocked By**: Task 11

  **References**:
  - `components/ResumeEditor.tsx:280-360` 鈥?鐜版湁 html2pdf CDN 鍔犺浇鍜屽鍑洪€昏緫
  - `types/html2pdf.d.ts` 鈥?html2pdf 绫诲瀷澹版槑
  - https://github.com/dolanmiu/docx 鈥?docx 搴撳畼鏂规枃妗?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: PDF 瀵煎嚭
    Tool: Playwright
    Steps:
      1. 鍦?ResumeGeneratePage 涓湁涓€浠藉畬鏁寸畝鍘?
      2. 鐐瑰嚮 "瀵煎嚭 PDF" 鎸夐挳
      3. 鏂█娴忚鍣ㄨЕ鍙戜笅杞?
      4. 鏂█涓嬭浇鏂囦欢涓?.pdf 鏍煎紡
    Expected Result: PDF 鏂囦欢涓嬭浇鎴愬姛
    Evidence: .sisyphus/evidence/task-13-pdf-export.png

  Scenario: DOCX 瀵煎嚭
    Tool: Playwright
    Steps:
      1. 鐐瑰嚮 "瀵煎嚭 DOCX" 鎸夐挳
      2. 鏂█娴忚鍣ㄨЕ鍙戜笅杞?
      3. 鏂█涓嬭浇鏂囦欢涓?.docx 鏍煎紡
    Expected Result: DOCX 鏂囦欢涓嬭浇鎴愬姛
    Evidence: .sisyphus/evidence/task-13-docx-export.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add PDF and DOCX export service`
  - Files: `services/exportService.ts`, `package.json`

### Wave 3 鈥?Phase 2 (AI 绠€鍘嗕紭鍖?+ 鍙屾ā寮?

- [x] 14. Upload 鈫?Parse 鈫?Render 浼樺寲娴佺▼椤甸潰

  **What to do**:
  - 瀹炵幇 `pages/ResumeOptimizePage.tsx`锛氫笂浼犵畝鍘?鈫?璋冪敤 `/api/resume/upload` 鈫?瑙ｆ瀽杩涘害鍔ㄧ敾 鈫?鍙充晶娓叉煋瑙ｆ瀽缁撴灉
  - 澶嶇敤 Wave 1 鐨?FileUpload 缁勪欢锛屾坊鍔犳嫋鎷戒笂浼犱氦浜?
  - 瑙ｆ瀽瀹屾垚鍚庯紝灏嗚В鏋愮粨鏋滐紙ResumeData JSON锛変紶缁?ResumePreview 缁勪欢娓叉煋鍒板彸渚?
  - 瑙ｆ瀽澶辫触鏃讹紙濡傛壂鎻忕増 PDF锛夛紝AI 鍦ㄨ亰澶╁尯鎻愮ず骞跺缓璁笂浼?Word 鐗堟湰
  - 宸︿晶浣跨敤 ChatPanel锛堜紶鍏?mode 鐩稿叧 props锛夛紝鍙充晶浣跨敤 ResumePreview
  - 涓婁紶鎴愬姛鍚庤嚜鍔ㄨЕ鍙戣瘎鍒嗚姹?鈫?杩涘叆 Task 15 鐨勮瘎鍒嗘姤鍛?

  **Must NOT do**:
  - 涓嶈鍦ㄤ富绾跨▼鎵ц PDF 瑙ｆ瀽锛堝悗绔凡鐢?Worker锛?
  - 涓嶈鐩存帴娓叉煋 mammoth 杈撳嚭锛堝悗绔凡 DOMPurify 娑堟瘨锛?
  - 涓嶈纭紪鐮佹枃浠跺ぇ灏忛檺鍒讹紙浠庨厤缃鍙栵級

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 娑夊強鏂囦欢涓婁紶浜や簰銆佺姸鎬佺鐞嗐€侀敊璇鐞嗭紝澶嶆潅搴︿腑楂?
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `playwright`: 姝や换鍔℃槸瀹炵幇锛屼笉鏄?E2E 娴嬭瘯

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T15, T17)
  - **Parallel Group**: Wave 3
  - **Blocks**: T16 (needs rendered resume to show item-by-item review)
  - **Blocked By**: T4 (upload endpoint), T11 (ResumePreview component)

  **References**:

  **Pattern References**:
  - `components/ChatPanel.tsx` 鈥?宸﹀彸甯冨眬 + rightContent prop锛屽鐢ㄧ浉鍚屽竷灞€缁撴瀯
  - `components/ResumePreview.tsx`锛圱11 浜у嚭锛夆€?鐢ㄤ簬鍙充晶娓叉煋瑙ｆ瀽鍚庣殑绠€鍘?

  **API/Type References**:
  - `types/resume.ts:ResumeData` 鈥?瑙ｆ瀽缁撴灉鐨?JSON 缁撴瀯
  - `server/api.js:POST /api/resume/upload`锛圱4 浜у嚭锛夆€?鏂囦欢涓婁紶绔偣

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` 5.1-5.2 鑺?鈥?涓婁紶涓庤В鏋愭祦绋?

  **WHY Each Reference Matters**:
  - ChatPanel 鐨?rightContent 妯″紡鏄湰椤电殑甯冨眬鍩虹
  - ResumePreview 缁勪欢鏄彸渚ф覆鏌撶殑鏍稿績锛屽繀椤讳簡瑙ｅ叾 props 鎺ュ彛
  - 涓婁紶绔偣鐨勮姹?鍝嶅簲鏍煎紡鍐冲畾鍓嶇鐘舵€佺鐞嗛€昏緫

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 涓婁紶 .docx 鏂囦欢骞舵覆鏌?
    Tool: Playwright
    Preconditions: 搴旂敤杩愯浜?http://localhost:5173, 娴嬭瘯鏂囦欢 test.docx 瀛樺湪
    Steps:
      1. 瀵艰埅鍒?/resume/optimize
      2. 鐐瑰嚮 FileUpload 鍖哄煙鎴栨嫋鎷?test.docx 鍒颁笂浼犲尯
      3. 绛夊緟瑙ｆ瀽杩涘害鍔ㄧ敾鏄剧ず锛坰elector: `.progress-bar` 鎴栫被浼硷級
      4. 鏂█鍙充晶 ResumePreview 鍖哄煙鍑虹幇瑙ｆ瀽鍚庣殑绠€鍘嗗唴瀹癸紙selector: `[data-testid="resume-preview"]`锛?
      5. 鏂█宸︿晶鑱婂ぉ鍖烘樉绀鸿В鏋愭垚鍔熸秷鎭?
    Expected Result: .docx 鏂囦欢涓婁紶 鈫?瑙ｆ瀽 鈫?鍙充晶娓叉煋瀹屾暣绠€鍘嗗唴瀹?
    Failure Indicators: 涓婁紶璇锋眰 4xx/5xx, 鍙充晶绌虹櫧, 瑙ｆ瀽杩涘害鍗′綇
    Evidence: .sisyphus/evidence/task-14-docx-upload.png

  Scenario: 涓婁紶鏃犳晥鏂囦欢鏍煎紡
    Tool: Playwright
    Preconditions: 鍑嗗涓€涓?.txt 鏂囦欢
    Steps:
      1. 瀵艰埅鍒?/resume/optimize
      2. 涓婁紶 test.txt 鏂囦欢
      3. 鏂█ FileUpload 缁勪欢鏄剧ず閿欒鎻愮ず锛?浠呮敮鎸?.docx 鍜?.pdf 鏍煎紡"锛?
    Expected Result: 鎷掔粷涓婁紶锛屽弸濂介敊璇彁绀?
    Evidence: .sisyphus/evidence/task-14-invalid-file.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add upload鈫抪arse鈫抮ender optimization flow`
  - Files: `pages/ResumeOptimizePage.tsx`

- [x] 15. 浜旂淮搴﹁瘎鍒嗘姤鍛婄粍浠?

  **What to do**:
  - 鍒涘缓 `components/ScoreReport.tsx`锛氭帴鏀惰瘎鍒嗘暟鎹紝娓叉煋浜旂淮搴﹁瘎鍒嗘姤鍛?
  - 浜旂淮搴︼細ATS 鍏煎鎬с€佸唴瀹瑰奖鍝嶅姏銆佸矖浣嶅尮閰嶅害銆佺粨鏋勪笌鎺掔増銆佽瑷€璐ㄩ噺
  - 椤堕儴鏄剧ず缁煎悎璇勫垎锛堢櫨鍒嗘瘮 + 杩涘害鏉?+ 鏁板瓧鍒嗘暟锛?
  - 姣忎釜缁村害鍗曠嫭杩涘害鏉?+ 鐧惧垎姣斿垎鏁?
  - 搴曢儴鏄剧ず浼樺寲寤鸿鎬绘暟锛屾寜浼樺厛绾у垎缁勶紙馃敶 楂?/ 馃煛 涓?/ 馃煝 浣庯級
  - 娣诲姞"寮€濮嬮€愭潯浼樺寲 鈫?鎸夐挳锛岀偣鍑诲悗杩涘叆 Task 16 鐨勯€愭潯浼樺寲娴佺▼
  - 鍒涘缓 `/api/resume/score` 鍚庣绔偣锛屾帴鏀?ResumeData JSON锛岃皟鐢?AI 鐢熸垚璇勫垎
  - 璇勫垎寮曟搸浣跨敤 `server/scoringEngine.js`锛圱12 浜у嚭锛夎繘琛屽熀纭€ ATS 璇勫垎 + AI 琛ュ厖缁村害璇勫垎

  **Must NOT do**:
  - 涓嶈纭紪鐮佽瘎鍒嗙粨鏋滐紙蹇呴』浠?AI + 瑙勫垯寮曟搸璁＄畻锛?
  - 涓嶈鍦ㄥ墠绔洿鎺ヨ绠楄瘎鍒嗭紙鍚庣缁熶竴澶勭悊锛?
  - 涓嶈鐪佺暐浠讳綍缁村害

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 璇勫垎鎶ュ憡鏄珮搴﹁瑙夊寲鐨勭粍浠讹紝闇€瑕佺簿纭殑杩涘害鏉°€侀鑹茬紪鐮併€佸竷灞€
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `playwright`: 瀹炵幇闃舵锛屼笉鏄祴璇?

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T14, T17)
  - **Parallel Group**: Wave 3
  - **Blocks**: T16 (璇勫垎鎶ュ憡鏄€愭潯浼樺寲鐨勫叆鍙?
  - **Blocked By**: T12 (scoring engine), T3 (ScoreCard shared component)

  **References**:

  **Pattern References**:
  - `components/shared/ScoreCard.tsx`锛圱3 浜у嚭锛夆€?鍗曠淮搴﹁瘎鍒嗗崱鐗囩粍浠讹紝鍦ㄨ繖閲岀粍鍚堜娇鐢?
  - `components/shared/ProgressBar.tsx`锛圱3 浜у嚭锛夆€?杩涘害鏉＄粍浠?

  **API/Type References**:
  - `types/resume.ts:ScoreReport` 鈥?璇勫垎鎶ュ憡鏁版嵁缁撴瀯
  - `server/scoringEngine.js`锛圱12 浜у嚭锛夆€?璇勫垎寮曟搸 API

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` 5.3 鑺?鈥?浼樺寲鎶ュ憡鍛堢幇鐨?wireframe锛堢患鍚堣瘎鍒嗐€佷簲缁村害銆佷紭鍖栧缓璁粺璁★級

  **WHY Each Reference Matters**:
  - ScoreCard 鍜?ProgressBar 鏄瀯寤鸿瘎鍒嗘姤鍛婄殑鍩虹 UI 鍘熷瓙
  - 璁捐鏂囨。 wireframe 鏄敤鎴锋湡鏈涚殑瑙嗚鏍囧噯

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 璇勫垎鎶ュ憡姝ｇ‘娓叉煋
    Tool: Playwright
    Preconditions: 宸蹭笂浼犲苟瑙ｆ瀽绠€鍘嗭紙T14 娴佺▼瀹屾垚锛?
    Steps:
      1. 涓婁紶娴嬭瘯绠€鍘嗗苟绛夊緟瑙ｆ瀽瀹屾垚
      2. 鏂█宸︿晶鍑虹幇璇勫垎鎶ュ憡鍖哄煙锛坰elector: `[data-testid="score-report"]`锛?
      3. 鏂█缁煎悎璇勫垎鏁板瓧鍙锛堝 "68/100"锛?
      4. 鏂█ 5 涓淮搴﹁繘搴︽潯鍧囧彲瑙侊紙ATS銆佸唴瀹瑰奖鍝嶅姏銆佸矖浣嶅尮閰嶅害銆佺粨鏋勪笌鎺掔増銆佽瑷€璐ㄩ噺锛?
      5. 鏂█浼樺寲寤鸿缁熻鏄剧ず锛堭煍?楂樹紭鍏?N 鏉?/ 馃煛 涓紭鍏?N 鏉?/ 馃煝 浣庝紭鍏?N 鏉★級
      6. 鏂█"寮€濮嬮€愭潯浼樺寲"鎸夐挳鍙涓斿彲鐐瑰嚮
    Expected Result: 瀹屾暣浜旂淮搴﹁瘎鍒嗘姤鍛婃覆鏌擄紝鎵€鏈夊厓绱犲彲瑙?
    Failure Indicators: 鍒嗘暟鏄剧ず NaN, 杩涘害鏉′笉娓叉煋, 缁村害缂哄け
    Evidence: .sisyphus/evidence/task-15-score-report.png

  Scenario: 璇勫垎 API 杩斿洖姝ｇ‘缁撴瀯
    Tool: Bash (curl)
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/score -H "Content-Type: application/json" -d '{"resumeData": {...test data...}}'
      2. 鏂█ HTTP 200
      3. 鏂█ response 鍖呭惈 overallScore (number), dimensions (array of 5), suggestions (array)
    Expected Result: API 杩斿洖瀹屾暣璇勫垎缁撴瀯
    Evidence: .sisyphus/evidence/task-15-score-api.txt
  ```

  **Commit**: YES
  - Message: `feat(resume): add 5-dimension score report component and API endpoint`
  - Files: `components/ScoreReport.tsx`, `server/api.js`

- [x] 16. 閫愭潯浼樺寲浜や簰

  **What to do**:
  - 鍦ㄤ紭鍖栭〉闈㈠疄鐜伴€愭潯浼樺寲娴佺▼锛氳瘎鍒嗘姤鍛婄偣鍑?寮€濮嬮€愭潯浼樺寲"鍚庯紝AI 鎸変紭鍏堢骇閫愭潯灞曠ず寤鸿
  - 姣忔潯寤鸿灞曠ず锛氫紭鍏堢骇鏍囩锛堭煍?馃煛/馃煝锛夈€佸綋鍓嶅唴瀹广€佸缓璁慨鏀瑰唴瀹广€佹搷浣滄寜閽?
  - 涓変釜鎿嶄綔鎸夐挳锛歔鉁?閲囩撼淇敼] [鉁忥笍 鎴戞潵鏀筣 [鈴笍 璺宠繃]
  - 閲囩撼淇敼锛氳嚜鍔ㄦ洿鏂板彸渚х畝鍘嗗搴斿尯鍩燂紝鍖哄煙鐭殏楂樹寒
  - 鎴戞潵鏀癸細灞曞紑鍐呰仈缂栬緫鍣紝鐢ㄦ埛鎵嬪姩淇敼鍚庣‘璁?
  - 璺宠繃锛氳繘鍏ヤ笅涓€鏉″缓璁?
  - 鎵€鏈夊缓璁鐞嗗畬姣曞悗锛屾樉绀轰紭鍖栨眹鎬伙紙閲囩撼/鎵嬫敼/璺宠繃鐨勭粺璁★級
  - 鍗忎綔妯″紡涓嬶細濡備笂鎵€杩伴€愭潯纭
  - 鑷┚妯″紡涓嬶細鍙傝 T18

  **Must NOT do**:
  - 涓嶈涓€娆℃€ф樉绀烘墍鏈夊缓璁紙蹇呴』閫愭潯灞曠ず锛?
  - 涓嶈涓㈠け鐢ㄦ埛鐨?鎴戞潵鏀?缂栬緫鍐呭
  - 涓嶈鍦ㄨ烦杩囨椂淇敼绠€鍘嗘暟鎹?

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 澶嶆潅鐨勭姸鎬佹満閫昏緫锛堝綋鍓嶅缓璁储寮曘€佹搷浣滅被鍨嬨€佺畝鍘嗘暟鎹悓姝ユ洿鏂般€侀珮浜姩鏁堬級
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential (after T14 + T15)
  - **Blocks**: T18 (鑷┚妯″紡渚濊禆閫愭潯浼樺寲鐨勬暟鎹祦)
  - **Blocked By**: T14 (闇€瑕佸凡娓叉煋鐨勭畝鍘?, T15 (闇€瑕佽瘎鍒嗘姤鍛婂拰寤鸿鍒楄〃)

  **References**:

  **Pattern References**:
  - `components/ChatPanel.tsx:rightContent` 鈥?瀵硅瘽鍖烘搷浣滄寜閽殑宓屽叆鏂瑰紡
  - `components/ResumePreview.tsx`锛圱11 浜у嚭锛夆€?闇€瑕佺悊瑙ｅ浣曞眬閮ㄦ洿鏂板拰楂樹寒

  **API/Type References**:
  - `types/resume.ts:OptimizationSuggestion` 鈥?寤鸿鏁版嵁缁撴瀯锛坧riority, original, suggested, section, itemIndex锛?

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` 5.4 鑺?鈥?閫愭潯浼樺寲浜や簰鐨?wireframe 鍜屼笁鎸夐挳鎿嶄綔

  **WHY Each Reference Matters**:
  - 璁捐鏂囨。 5.4 鑺傛槸浜や簰璁捐鐨勫敮涓€鏍囧噯锛屼笁鎸夐挳琛屼负涓嶅彲鏇存敼
  - ResumePreview 鐨勫眬閮ㄦ洿鏂?API 鍐冲畾浜?閲囩撼淇敼"鐨勫疄鐜版柟寮?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 閫愭潯浼樺寲 鈥?閲囩撼淇敼
    Tool: Playwright
    Preconditions: 宸蹭笂浼犵畝鍘嗭紝璇勫垎鎶ュ憡宸茬敓鎴?
    Steps:
      1. 鐐瑰嚮"寮€濮嬮€愭潯浼樺寲"鎸夐挳
      2. 鏂█绗竴鏉″缓璁樉绀猴紙鍚紭鍏堢骇鏍囩銆佸綋鍓嶅唴瀹广€佸缓璁慨鏀癸級
      3. 鐐瑰嚮"鉁?閲囩撼淇敼"鎸夐挳
      4. 鏂█鍙充晶绠€鍘嗗搴斿尯鍩熷唴瀹瑰凡鏇存柊涓哄缓璁唴瀹?
      5. 鏂█鏇存柊鍖哄煙鐭殏楂樹寒鍔ㄦ晥锛圕SS transition锛?
      6. 鏂█鑷姩鏄剧ず涓嬩竴鏉″缓璁?
    Expected Result: 閲囩撼鍚庣畝鍘嗗疄鏃舵洿鏂帮紝杩涘叆涓嬩竴鏉?
    Evidence: .sisyphus/evidence/task-16-accept-suggestion.png

  Scenario: 閫愭潯浼樺寲 鈥?璺宠繃
    Tool: Playwright
    Steps:
      1. 鍦ㄤ换鎰忓缓璁笂鐐瑰嚮"鈴笍 璺宠繃"
      2. 鏂█鍙充晶绠€鍘嗗唴瀹规湭鍙樺寲
      3. 鏂█杩涘叆涓嬩竴鏉″缓璁?
    Expected Result: 璺宠繃涓嶄慨鏀圭畝鍘?
    Evidence: .sisyphus/evidence/task-16-skip-suggestion.png

  Scenario: 浼樺寲瀹屾垚 鈥?姹囨€荤粺璁?
    Tool: Playwright
    Steps:
      1. 澶勭悊瀹屾墍鏈夊缓璁紙閲囩撼鑻ュ共銆佽烦杩囪嫢骞诧級
      2. 鏂█鏄剧ず浼樺寲姹囨€伙紙閲囩撼 N 鏉?/ 鎵嬫敼 N 鏉?/ 璺宠繃 N 鏉★級
    Expected Result: 姹囨€荤粺璁℃纭?
    Evidence: .sisyphus/evidence/task-16-summary.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add item-by-item optimization interaction with accept/edit/skip`
  - Files: `pages/ResumeOptimizePage.tsx`, `components/SuggestionCard.tsx`

- [x] 17. Co-pilot / Auto-pilot 妯″紡 Toggle + Toolbar

  **What to do**:
  - 鍒涘缓 `components/ModeToggle.tsx`锛氬弻妯″紡鍒囨崲缁勪欢锛堝崗浣滄ā寮?鉄?鑷┚妯″紡锛?
  - 浣跨敤 Toggle 缁勪欢锛圱3 浜у嚭锛夛紝宸︽爣绛?鍗忎綔"銆佸彸鏍囩"鑷┚"
  - 鍒囨崲鏃舵樉绀虹‘璁ゆ彁绀猴紙"鍒囨崲鍒拌嚜椹炬ā寮忓悗锛孉I 灏嗚嚜鍔ㄦ墽琛屾墍鏈夊缓璁€傜‘瀹氾紵"锛?
  - 闆嗘垚鍒?ChatPanel 椤堕儴宸ュ叿鏍忓尯鍩?
  - 妯″紡鍒囨崲褰卞搷 T16 閫愭潯浼樺寲琛屼负锛氬崗浣滄ā寮忛€愭潯纭 vs 鑷┚妯″紡鑷姩鎵ц
  - 浠?`services/llmService.ts` 鐨?mode state锛圱7 浜у嚭锛夎鍙?鏇存柊妯″紡

  **Must NOT do**:
  - 涓嶈鍦ㄦ病鏈夌‘璁ょ殑鎯呭喌涓嬪垏鎹㈠埌鑷┚妯″紡锛堥渶瑕佺敤鎴风‘璁わ級
  - 涓嶈褰卞搷姝ｅ湪杩涜鐨勪紭鍖栨祦绋嬩腑闂村垏鎹紙搴旀彁绀哄厛瀹屾垚褰撳墠鎿嶄綔锛?

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: UI 缁勪欢绠€鍗曪紝涓昏鏄?Toggle 澶嶇敤 + 鐘舵€佺粦瀹?
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T14, T15)
  - **Parallel Group**: Wave 3
  - **Blocks**: T18 (鑷┚妯″紡闇€瑕?Toggle 鏉ユ縺娲?, T19 (鏅鸿兘鎺ㄨ崘闇€瑕佹ā寮忕姸鎬?
  - **Blocked By**: T3 (Toggle 缁勪欢), T7 (mode state management)

  **References**:

  **Pattern References**:
  - `components/shared/Toggle.tsx`锛圱3 浜у嚭锛夆€?Toggle 缁勪欢
  - `services/llmService.ts`锛圱7 浜у嚭锛夆€?mode state (copilot/autopilot)

  **API/Type References**:
  - `types.ts:ResumeMode`锛圱7 浜у嚭锛夆€?'copilot' | 'autopilot' union type

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` 绗竷鑺備氦浜掓灦鏋勫浘 鈥?妯″紡鍒囨崲浣嶇疆

  **WHY Each Reference Matters**:
  - Toggle 缁勪欢鐨?props 鎺ュ彛鍐冲畾 ModeToggle 鐨勫疄鐜版柟寮?
  - llmService 鐨?mode state 鏄叏灞€鐘舵€佹簮锛孧odeToggle 蹇呴』璇诲啓瀹?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 妯″紡鍒囨崲 鈥?鍗忎綔鈫掕嚜椹?
    Tool: Playwright
    Steps:
      1. 瀵艰埅鍒?/resume/optimize
      2. 鏂█榛樿妯″紡涓?鍗忎綔"锛坰elector: `[data-testid="mode-toggle"]` 鐘舵€侊級
      3. 鐐瑰嚮 Toggle 鍒囨崲鍒?鑷┚"
      4. 鏂█纭寮圭獥鍑虹幇锛?鍒囨崲鍒拌嚜椹炬ā寮?..纭畾锛?锛?
      5. 鐐瑰嚮纭
      6. 鏂█妯″紡宸插垏鎹负"鑷┚"
    Expected Result: 鍒囨崲鎴愬姛锛岄渶鐢ㄦ埛纭
    Evidence: .sisyphus/evidence/task-17-mode-switch.png

  Scenario: 妯″紡鍒囨崲 鈥?鍙栨秷鍒囨崲
    Tool: Playwright
    Steps:
      1. 鐐瑰嚮 Toggle 鍒囨崲
      2. 鍦ㄧ‘璁ゅ脊绐楃偣鍑?鍙栨秷"
      3. 鏂█妯″紡鏈敼鍙橈紙浠嶄负"鍗忎綔"锛?
    Expected Result: 鍙栨秷鍚庢ā寮忎笉鍙?
    Evidence: .sisyphus/evidence/task-17-mode-cancel.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add co-pilot/auto-pilot mode toggle with confirmation`
  - Files: `components/ModeToggle.tsx`

- [x] 18. Auto-pilot 鑷姩鎵ц + 淇敼鏃ュ織

  **What to do**:
  - 鎵╁睍 T16 鐨勯€愭潯浼樺寲娴佺▼锛屽湪鑷┚妯″紡涓嬶細
    - AI 鑷姩鎵ц鎵€鏈変紭鍖栧缓璁紙涓嶇瓑寰呯敤鎴风‘璁わ級
    - 宸︿晶鑱婂ぉ鍖哄疄鏃跺垪鍑烘瘡鏉′慨鏀规棩蹇楋紙"宸蹭慨鏀癸細宸ヤ綔缁忓巻绗?1 鏉?鈫?STAR 閲嶅啓"锛?
    - 鍙充晶绠€鍘嗛€愭鏇存柊锛屾瘡娆′慨鏀瑰搴斿尯鍩熼珮浜?
  - 淇敼鏃ュ織缁勪欢 `components/ModificationLog.tsx`锛氭樉绀烘墍鏈夎嚜鍔ㄦ墽琛岀殑淇敼锛屾瘡鏉″彲鐐瑰嚮灞曞紑鏌ョ湅鍘熷/淇敼瀵规瘮
  - 鑷姩鎵ц瀹屾瘯鍚庢樉绀烘眹鎬伙紙涓?T16 鐩稿悓鏍煎紡锛屼絾鍏ㄩ儴涓?鑷姩閲囩撼"锛?
  - 鐢ㄦ埛鍙湪鏃ュ織涓偣鍑?鎾ら攢"浠绘剰涓€鏉′慨鏀?

  **Must NOT do**:
  - 涓嶈鍦ㄨ嚜椹炬ā寮忎笅瀹屽叏鏃犲弽棣堬紙蹇呴』鏈夊疄鏃舵棩蹇楋級
  - 涓嶈涓㈠け鎾ら攢鑳藉姏锛堟瘡鏉′慨鏀瑰繀椤诲彲鍥為€€锛?
  - 涓嶈涓€娆℃€у叏閮ㄤ慨鏀癸紙搴旈€愭潯鎵ц骞堕€愭潯鏄剧ず鏃ュ織锛屾湁鍔ㄦ晥鑺傚锛?

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 娑夊強寮傛閫愭潯鎵ц銆佸疄鏃舵棩蹇楁祦銆佹挙閿€鏍堛€佸姩鏁堢紪鎺?
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential (after T16, T17)
  - **Blocks**: T19 (鏅鸿兘鎺ㄨ崘鍩轰簬鑷┚妯″紡鐨勮涓?
  - **Blocked By**: T16 (閫愭潯浼樺寲閫昏緫), T17 (妯″紡 Toggle)

  **References**:

  **Pattern References**:
  - T16 鐨勯€愭潯浼樺寲娴佺▼ 鈥?鑷┚妯″紡鏄崗浣滄ā寮忕殑鑷姩鍖栫増鏈?
  - `components/ChatPanel.tsx` 鈥?娑堟伅娴佸紡鏄剧ず妯″紡锛屼慨鏀规棩蹇楀鐢ㄧ被浼肩殑娑堟伅娴?UI

  **API/Type References**:
  - `types/resume.ts:ModificationLogEntry` 鈥?淇敼鏃ュ織鏉＄洰鏁版嵁缁撴瀯

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` 5.4 鑺?鈥?"鑷┚妯″紡琛屼负锛欰I 鑷姩鎵ц鍏ㄩ儴淇敼锛屽璇濆尯鍒楀嚭淇敼鏃ュ織渚涚敤鎴峰洖椤?

  **WHY Each Reference Matters**:
  - T16 鐨勫缓璁鐞嗛€昏緫鏄嚜椹炬ā寮忕殑鍩虹锛岃嚜椹炬ā寮忓彧鏄嚜鍔ㄨ皟鐢?閲囩撼"
  - 璁捐鏂囨。鏄庣‘浜嗘棩蹇楁牸寮忓拰鐢ㄦ埛鍙洖椤剧殑瑕佹眰

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 鑷┚妯″紡鑷姩鎵ц鍏ㄩ儴寤鸿
    Tool: Playwright
    Preconditions: 宸蹭笂浼犵畝鍘嗭紝璇勫垎瀹屾垚锛屾ā寮忓垏鎹负"鑷┚"
    Steps:
      1. 鍒囨崲鍒拌嚜椹炬ā寮?
      2. 鐐瑰嚮"寮€濮嬮€愭潯浼樺寲"
      3. 绛夊緟鑷姩鎵ц瀹屾垚锛堟瘡鏉″缓璁棿鏈夌煭鏆傚欢杩燂級
      4. 鏂█宸︿晶鑱婂ぉ鍖烘樉绀轰慨鏀规棩蹇楋紙澶氭潯"宸蹭慨鏀癸細..."娑堟伅锛?
      5. 鏂█鍙充晶绠€鍘嗗凡鏇存柊鎵€鏈夊缓璁殑鍐呭
      6. 鏂█鏄剧ず鑷姩鎵ц姹囨€?
    Expected Result: AI 鑷姩澶勭悊鎵€鏈夊缓璁紝鏃ュ織瀹炴椂鏇存柊
    Evidence: .sisyphus/evidence/task-18-autopilot-execution.png

  Scenario: 鎾ら攢鍗曟潯鑷姩淇敼
    Tool: Playwright
    Steps:
      1. 鑷┚妯″紡鎵ц瀹屾瘯鍚?
      2. 鍦ㄤ慨鏀规棩蹇椾腑鎵惧埌鏌愭潯淇敼锛岀偣鍑?鎾ら攢"
      3. 鏂█鍙充晶绠€鍘嗗搴斿尯鍩熸仮澶嶄负鍘熷鍐呭
      4. 鏂█鏃ュ織涓鏉℃爣璁颁负"宸叉挙閿€"
    Expected Result: 鍗曟潯淇敼鍙挙閿€锛岀畝鍘嗘仮澶?
    Evidence: .sisyphus/evidence/task-18-undo-modification.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add auto-pilot execution with modification log and undo`
  - Files: `components/ModificationLog.tsx`, `pages/ResumeOptimizePage.tsx`

- [x] 19. 鏅鸿兘妯″紡鎺ㄨ崘锛堣繛缁悓鎰忚Е鍙戯級

  **What to do**:
  - 鍦ㄥ崗浣滄ā寮忎笅锛岃拷韪敤鎴疯繛缁?閲囩撼淇敼"娆℃暟
  - 褰撹繛缁噰绾?鈮?3 娆℃椂锛岃Е鍙戞櫤鑳芥帹鑽愭彁绀猴細"浣犲凡杩炵画鎺ュ彈 3 鏉″缓璁紝瑕佸垏鎹㈠埌鑷┚妯″紡鑷姩瀹屾垚鍓╀綑浼樺寲鍚楋紵"
  - 鐢ㄦ埛鎺ュ彈 鈫?鑷姩鍒囨崲鍒拌嚜椹炬ā寮忥紙璺宠繃纭寮圭獥锛?
  - 鐢ㄦ埛鎷掔粷 鈫?鍏抽棴鎻愮ず锛岀户缁崗浣滄ā寮忥紝閲嶇疆璁℃暟鍣?
  - 鎺ㄨ崘鎻愮ず鏍峰紡锛氳交閲?toast/banner锛屼笉闃绘柇褰撳墠娴佺▼
  - 姣忔"璺宠繃"鎴?鎴戞潵鏀?閲嶇疆杩炵画璁℃暟鍣?

  **Must NOT do**:
  - 涓嶈鍦ㄦ瘡娆￠噰绾冲悗閮藉脊鎻愮ず锛堝繀椤昏揪鍒伴槇鍊?3 娆¤繛缁級
  - 涓嶈浣跨敤妯℃€佸脊绐楅樆鏂祦绋嬶紙鐢?toast/banner锛?
  - 涓嶈鍦ㄨ嚜椹炬ā寮忎笅瑙﹀彂姝ゅ姛鑳?

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 绠€鍗曠殑璁℃暟鍣ㄩ€昏緫 + toast 鎻愮ず锛屽鏉傚害浣?
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential (after T18)
  - **Blocks**: None
  - **Blocked By**: T16 (渚濊禆閫愭潯浼樺寲鐨勬搷浣滆拷韪?, T17 (渚濊禆妯″紡鍒囨崲鍔熻兘), T18 (渚濊禆鑷┚妯″紡)

  **References**:

  **Pattern References**:
  - T16 閫愭潯浼樺寲娴佺▼ 鈥?鍦?閲囩撼淇敼"鍥炶皟涓姞鍏ヨ鏁伴€昏緫
  - T17 ModeToggle 鈥?璋冪敤妯″紡鍒囨崲鏃惰烦杩囩‘璁ゅ脊绐楃殑鐗规畩璺緞

  **API/Type References**:
  - `services/llmService.ts:setMode`锛圱7 浜у嚭锛夆€?妯″紡鍒囨崲 API

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` Phase 2 鈥?"鏅鸿兘妯″紡鎺ㄨ崘锛堣繛缁悓鎰忚Е鍙戯級"

  **WHY Each Reference Matters**:
  - T16 鐨?閲囩撼"鍥炶皟鏄鏁拌Е鍙戠偣
  - T17 鐨勬ā寮忓垏鎹㈤渶鏀寔"璺宠繃纭"鐨勫唴閮ㄨ皟鐢ㄨ矾寰?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 杩炵画閲囩撼 3 娆¤Е鍙戞帹鑽?
    Tool: Playwright
    Preconditions: 鍗忎綔妯″紡锛岃瘎鍒嗘姤鍛婃湁 4+ 鏉″缓璁?
    Steps:
      1. 寮€濮嬮€愭潯浼樺寲
      2. 杩炵画鐐瑰嚮"鉁?閲囩撼淇敼"3 娆?
      3. 鏂█鍑虹幇 toast/banner 鎺ㄨ崘鎻愮ず锛坱ext contains "鍒囨崲鍒拌嚜椹炬ā寮?锛?
      4. 鐐瑰嚮"鎺ュ彈"
      5. 鏂█妯″紡鑷姩鍒囨崲涓?鑷┚"
      6. 鏂█鍓╀綑寤鸿鑷姩鎵ц
    Expected Result: 3 娆¤繛缁噰绾冲悗瑙﹀彂鎺ㄨ崘锛屾帴鍙楀悗鍒囨崲妯″紡
    Evidence: .sisyphus/evidence/task-19-smart-recommend.png

  Scenario: 涓棿璺宠繃閲嶇疆璁℃暟
    Tool: Playwright
    Steps:
      1. 閲囩撼 2 娆?鈫?璺宠繃 1 娆?鈫?閲囩撼 2 娆?
      2. 鏂█鏈Е鍙戞帹鑽愭彁绀猴紙鍥犱负璺宠繃閲嶇疆浜嗚鏁板櫒锛?
    Expected Result: 闈炶繛缁噰绾充笉瑙﹀彂鎺ㄨ崘
    Evidence: .sisyphus/evidence/task-19-reset-counter.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add smart mode recommendation on consecutive accepts`
  - Files: `pages/ResumeOptimizePage.tsx`

### Wave 4 鈥?Phase 3 (AI 绠€鍘嗚瘖鏂?+ 鍙鍖?

- [x] 20. 璇婃柇杈撳叆椤甸潰锛堜笂浼犵畝鍘?+ JD 杈撳叆锛?

  **What to do**:
  - 瀹炵幇 `pages/ResumeDiagnosePage.tsx`锛氫袱姝ヨ緭鍏ョ晫闈?
  - Step 1: 涓婁紶绠€鍘嗭紙澶嶇敤 FileUpload 缁勪欢锛屾敮鎸?.docx / .pdf锛?
  - Step 2: 鏂囨湰鍩熻緭鍏ョ洰鏍囧矖浣?JD锛堢矘璐村矖浣嶆弿杩帮級
  - "馃攳 寮€濮嬭瘖鏂?鎸夐挳锛屼袱姝ラ兘瀹屾垚鍚庡彲鐐瑰嚮
  - 鐐瑰嚮鍚庤皟鐢?`/api/resume/diagnose` 绔偣锛屼紶鍏ヨВ鏋愬悗鐨勭畝鍘嗘暟鎹?+ JD 鏂囨湰
  - 璇婃柇鏈熼棿鏄剧ず鍔犺浇鍔ㄧ敾锛?AI 姝ｅ湪鍒嗘瀽浣犵殑绠€鍘嗕笌宀椾綅鍖归厤搴?.."锛?
  - 璇婃柇瀹屾垚鍚庤繘鍏?Task 21-24 鐨勫彲瑙嗗寲鎶ュ憡

  **Must NOT do**:
  - 涓嶈鍏佽鍙笂浼犵畝鍘嗕笉濉?JD 灏卞紑濮嬭瘖鏂紙涓ゆ閮藉繀椤诲畬鎴愶級
  - 涓嶈閲嶅瀹炵幇鏂囦欢涓婁紶閫昏緫锛堝鐢?T4 鐨勭鐐瑰拰 T3 鐨?FileUpload 缁勪欢锛?

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 娑夊強澶氭琛ㄥ崟銆佹枃浠朵笂浼犮€丄PI 璋冪敤銆佸姞杞界姸鎬佺鐞?
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T21, T22, T23)
  - **Parallel Group**: Wave 4
  - **Blocks**: T24 (缁煎悎浠〃鐩樹緷璧栧畬鏁磋瘖鏂粨鏋?
  - **Blocked By**: T4 (upload endpoint), T5 (diagnostician agent prompt)

  **References**:

  **Pattern References**:
  - `components/shared/FileUpload.tsx`锛圱3 浜у嚭锛夆€?鏂囦欢涓婁紶缁勪欢
  - `pages/ResumeOptimizePage.tsx`锛圱14 浜у嚭锛夆€?涓婁紶+瑙ｆ瀽娴佺▼鐨勫弬鑰冨疄鐜?

  **API/Type References**:
  - `types/resume.ts:DiagnosisInput` 鈥?{resumeData: ResumeData, jobDescription: string}
  - `types/resume.ts:DiagnosisReport` 鈥?璇婃柇缁撴灉鏁版嵁缁撴瀯

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` 6.2 鑺?鈥?杈撳叆鐣岄潰 wireframe

  **WHY Each Reference Matters**:
  - T14 鐨勪笂浼犳祦绋嬫槸鏈〉鍓嶅崐閮ㄥ垎鐨勫弬鑰?
  - 璁捐鏂囨。 6.2 鑺?wireframe 瀹氫箟浜嗕袱姝ヨ緭鍏ョ殑纭垏甯冨眬

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 瀹屾暣璇婃柇杈撳叆娴佺▼
    Tool: Playwright
    Preconditions: 娴嬭瘯鏂囦欢 test.docx 瀛樺湪
    Steps:
      1. 瀵艰埅鍒?/resume/diagnose
      2. 涓婁紶 test.docx锛坰tep 1锛?
      3. 鏂█涓婁紶鎴愬姛鎻愮ず
      4. 鍦?JD 鏂囨湰鍩熺矘璐存祴璇?JD 鏂囨湰锛坰elector: `textarea[data-testid="jd-input"]`锛?
      5. 鏂█"寮€濮嬭瘖鏂?鎸夐挳鍙樹负鍙偣鍑荤姸鎬?
      6. 鐐瑰嚮"寮€濮嬭瘖鏂?
      7. 鏂█鍔犺浇鍔ㄧ敾鍑虹幇
      8. 绛夊緟璇婃柇瀹屾垚锛坱imeout: 30s锛?
      9. 鏂█璇婃柇鎶ュ憡鍖哄煙娓叉煋
    Expected Result: 涓ゆ瀹屾垚鍚庤Е鍙戣瘖鏂紝鍔犺浇鈫掓姤鍛婃覆鏌?
    Failure Indicators: 鎸夐挳鏈縺娲伙紝API 閿欒锛屽姞杞借秴鏃?
    Evidence: .sisyphus/evidence/task-20-diagnosis-input.png

  Scenario: 浠呬笂浼犵畝鍘嗘湭濉?JD
    Tool: Playwright
    Steps:
      1. 涓婁紶鏂囦欢浣嗕笉濉啓 JD
      2. 鏂█"寮€濮嬭瘖鏂?鎸夐挳涓虹鐢ㄧ姸鎬侊紙disabled锛?
    Expected Result: 鎸夐挳绂佺敤锛屾棤娉曟彁浜?
    Evidence: .sisyphus/evidence/task-20-incomplete-input.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add diagnosis input page with resume upload and JD entry`
  - Files: `pages/ResumeDiagnosePage.tsx`, `server/api.js`

- [x] 21. 鍖归厤搴﹂浄杈惧浘缁勪欢锛堢粍浠?A锛?

  **What to do**:
  - 鍒涘缓 `components/diagnosis/MatchRadarChart.tsx`锛氭墿灞?JobRadar SVG 妯″紡
  - 浜旂淮搴﹂浄杈惧浘锛氭妧鏈妧鑳姐€佽涓氱粡楠屻€佽祫璐ㄨ瘉涔︺€佽蒋鎶€鑳姐€佸叧閿瘝瑕嗙洊锛堟垨鏍规嵁 AI 杩斿洖鐨勭淮搴﹀姩鎬佹覆鏌擄級
  - 鍙屽眰鏄剧ず锛氬鍦?宀椾綅瑕佹眰锛堣櫄绾匡級锛屽唴鍦?绠€鍘嗗尮閰嶏紙瀹炵嚎+濉厖锛?
  - 鍖归厤鍖哄煙缁胯壊濉厖锛屽樊璺濆尯鍩熺孩鑹?閫忔槑
  - 榧犳爣 hover 鏌愮淮搴︽樉绀哄叿浣撳垎鏁?tooltip
  - 鎺ユ敹 `dimensions: Array<{name: string, required: number, actual: number}>` 浣滀负 props

  **Must NOT do**:
  - 涓嶈浣跨敤绗笁鏂瑰浘琛ㄥ簱锛堝欢缁?JobRadar 鑷畾涔?SVG 椋庢牸锛?
  - 涓嶈纭紪鐮佺淮搴︽暟閲忥紙搴旀敮鎸佸姩鎬佺淮搴﹀垪琛級

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: SVG 缁樺浘 + 浜や簰鍔ㄦ晥 + 绮剧‘鍑犱綍璁＄畻锛岀函瑙嗚浠诲姟
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T20, T22, T23)
  - **Parallel Group**: Wave 4
  - **Blocks**: T24 (缁煎悎浠〃鐩樺寘鍚浄杈惧浘)
  - **Blocked By**: T3 (shared components), 鍊熼壌 JobRadar 妯″紡

  **References**:

  **Pattern References**:
  - `components/JobRadar.tsx` 鈥?鐜版湁 SVG 闆疯揪鍥剧粍浠讹紝鏄湰缁勪欢鐨勭洿鎺ュ弬鑰冿紙SVG 鍧愭爣璁＄畻銆乭over 浜や簰锛?

  **API/Type References**:
  - `types/resume.ts:RadarDimension` 鈥?{name: string, required: number, actual: number}

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` 6.3 缁勪欢 A 鈥?鍖归厤搴﹂浄杈惧浘 wireframe

  **WHY Each Reference Matters**:
  - JobRadar 鏄幇鏈?SVG 闆疯揪鍥剧殑瀹炵幇锛屽叾鍧愭爣绯昏绠椼€佸姩鐢汇€佷氦浜掓ā寮忔槸鏈粍浠剁殑鐩存帴钃濇湰
  - 璁捐鏂囨。瀹氫箟浜嗗弻灞傦紙宀椾綅 vs 绠€鍘嗭級鐨勮瑙夎鑼?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 闆疯揪鍥炬纭覆鏌撳弻灞傛暟鎹?
    Tool: Playwright
    Preconditions: 璇婃柇瀹屾垚锛岃繑鍥炲尮閰嶆暟鎹?
    Steps:
      1. 鍦ㄨ瘖鏂姤鍛婇〉闈㈡壘鍒伴浄杈惧浘鍖哄煙锛坰elector: `[data-testid="match-radar"]`锛?
      2. 鏂█ SVG 鍏冪礌瀛樺湪
      3. 鏂█涓や釜澶氳竟褰㈣矾寰勫瓨鍦紙澶栧湀=宀椾綅瑕佹眰锛屽唴鍦?绠€鍘嗗尮閰嶏級
      4. Hover 鏌愮淮搴︽爣绛撅紝鏂█ tooltip 鏄剧ず鍏蜂綋鍒嗘暟
    Expected Result: 鍙屽眰闆疯揪鍥炬覆鏌擄紝hover 鏄剧ず璇︽儏
    Failure Indicators: SVG 涓嶆覆鏌擄紝鍙湁涓€灞傦紝hover 鏃犲弽搴?
    Evidence: .sisyphus/evidence/task-21-radar-chart.png

  Scenario: 鍔ㄦ€佺淮搴︽暟閲?
    Tool: Bash (bun REPL)
    Steps:
      1. 瀵煎叆 MatchRadarChart 缁勪欢
      2. 浼犲叆 3 涓淮搴︽暟鎹?鈫?鏂█娓叉煋涓夎褰?
      3. 浼犲叆 6 涓淮搴︽暟鎹?鈫?鏂█娓叉煋鍏竟褰?
    Expected Result: 缁村害鏁伴噺鍔ㄦ€侀€傞厤
    Evidence: .sisyphus/evidence/task-21-dynamic-dims.txt
  ```

  **Commit**: YES
  - Message: `feat(resume): add match radar chart SVG component for diagnosis`
  - Files: `components/diagnosis/MatchRadarChart.tsx`

- [x] 22. 鎶€鑳藉樊璺濈煩闃电粍浠讹紙缁勪欢 B锛?

  **What to do**:
  - 鍒涘缓 `components/diagnosis/SkillGapMatrix.tsx`
  - 涓夌粍灞曠ず锛氣渽 宸插尮閰嶃€佲殸锔?绠€鍘嗕腑鏈変絾琛ㄨ堪涓嶈冻銆佲潓 缂哄け鍏抽敭椤?
  - 姣忕粍鐢ㄥ僵鑹叉爣绛?鍗＄墖灞曠ず鎶€鑳藉悕绉?
  - "琛ㄨ堪涓嶈冻"缁勭殑姣忎釜鍗＄墖涓嬫柟鏄剧ず鍏蜂綋鏀硅繘寤鸿锛堝"闇€鍔犻噺鍖?銆?闇€鍔犳渚?锛?
  - "缂哄け鍏抽敭椤?缁勭殑姣忎釜鍗＄墖涓嬫柟鏄剧ず琛屽姩寤鸿锛堝"寤鸿琛ュ厖"銆?寤鸿瀛︿範"锛?
  - 姣忕粍鏄剧ず鏁伴噺缁熻锛堝 "8/15"銆?3/15"銆?4/15"锛?
  - 鎺ユ敹 `skills: {matched: Skill[], weak: Skill[], missing: Skill[]}` 浣滀负 props

  **Must NOT do**:
  - 涓嶈鐪佺暐鏀硅繘寤鸿锛堟瘡涓?琛ㄨ堪涓嶈冻"鍜?缂哄け"椤瑰繀椤绘湁鍏蜂綋寤鸿锛?
  - 涓嶈浣跨敤鍒楄〃褰㈠紡锛堝繀椤绘槸鍗＄墖/鏍囩缃戞牸锛?

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 鏍囩缃戞牸甯冨眬銆侀鑹茬紪鐮併€佸搷搴斿紡鍗＄墖鎺掑垪锛岃瑙夊瘑闆嗗瀷
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T20, T21, T23)
  - **Parallel Group**: Wave 4
  - **Blocks**: T24 (缁煎悎浠〃鐩樺寘鍚妧鑳界煩闃?
  - **Blocked By**: T3 (shared components)

  **References**:

  **Pattern References**:
  - TailwindCSS 鏍囩/badge 鏍峰紡 鈥?椤圭洰宸茬敤 Tailwind锛屽鐢ㄤ竴鑷寸殑璁捐璇█

  **API/Type References**:
  - `types/resume.ts:SkillAnalysis` 鈥?{matched: Skill[], weak: Skill[], missing: Skill[]}
  - `types/resume.ts:Skill` 鈥?{name: string, suggestion?: string}

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` 6.3 缁勪欢 B 鈥?鎶€鑳藉樊璺濈煩闃?wireframe

  **WHY Each Reference Matters**:
  - 璁捐鏂囨。 wireframe 鏄庣‘浜嗕笁缁勫垎绫?+ 鏍囩鍗＄墖 + 寤鸿鏂囨湰鐨勫竷灞€

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 鎶€鑳界煩闃典笁缁勬纭覆鏌?
    Tool: Playwright
    Preconditions: 璇婃柇瀹屾垚
    Steps:
      1. 瀹氫綅鎶€鑳界煩闃靛尯鍩燂紙selector: `[data-testid="skill-gap-matrix"]`锛?
      2. 鏂█"宸插尮閰?缁勫彲瑙侊紝鏄剧ず缁胯壊鏍囩鍜岀粺璁★紙濡?"8/15"锛?
      3. 鏂█"琛ㄨ堪涓嶈冻"缁勫彲瑙侊紝姣忎釜鏍囩涓嬫柟鏈夋敼杩涘缓璁枃鏈?
      4. 鏂█"缂哄け鍏抽敭椤?缁勫彲瑙侊紝姣忎釜鏍囩涓嬫柟鏈夎鍔ㄥ缓璁?
    Expected Result: 涓夌粍鎶€鑳藉崱鐗囧畬鏁存覆鏌擄紝姣忕粍鏈夌粺璁″拰寤鸿
    Failure Indicators: 缁勭己澶憋紝寤鸿鏂囨湰涓虹┖锛岀粺璁′笉鏄剧ず
    Evidence: .sisyphus/evidence/task-22-skill-matrix.png

  Scenario: 绌烘暟鎹鐞?
    Tool: Playwright
    Steps:
      1. 浣跨敤鎵€鏈夋妧鑳介兘鍖归厤鐨勭畝鍘嗭紙weak=[], missing=[]锛?
      2. 鏂█"琛ㄨ堪涓嶈冻"鍜?缂哄け鍏抽敭椤?缁勬樉绀?鏃?鎴栭殣钘?
    Expected Result: 绌虹粍浼橀泤澶勭悊
    Evidence: .sisyphus/evidence/task-22-empty-groups.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add skill gap matrix component for diagnosis`
  - Files: `components/diagnosis/SkillGapMatrix.tsx`

- [x] 23. 缁忓巻鐩稿叧搴﹀鐓х粍浠讹紙缁勪欢 C锛?

  **What to do**:
  - 鍒涘缓 `components/diagnosis/ExperienceMatch.tsx`
  - 姣忚灞曠ず涓€涓矖浣嶆牳蹇冭姹?鈫愨啋 瀵瑰簲鐨勭敤鎴风粡鍘?
  - 姣忚鏄剧ず锛氬矖浣嶈姹傛枃鏈€佸尮閰嶇殑缁忓巻锛堝彲鑳藉鏉℃垨"鏈壘鍒?锛夈€佸尮閰嶅害鐧惧垎姣旇繘搴︽潯銆佹敼杩涘缓璁?
  - 鍖归厤搴﹁繘搴︽潯棰滆壊缂栫爜锛堚墺70% 缁胯壊, 40-69% 榛勮壊, <40% 绾㈣壊锛?
  - 鏈尮閰嶉」锛?%锛夌獊鍑烘樉绀哄苟鎻愪緵瀛︿範/琛ュ厖寤鸿
  - 鎺ユ敹 `matches: Array<{requirement: string, experiences: string[], matchScore: number, suggestion: string}>` 浣滀负 props

  **Must NOT do**:
  - 涓嶈鐪佺暐鏀硅繘寤鸿锛堟瘡鏉″鐓у繀椤绘湁寤鸿锛?
  - 涓嶈鐢ㄧ函鏂囨湰鍒楄〃锛堥渶瑕佺粨鏋勫寲鐨勫弻鍒楀鐓у竷灞€锛?

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 鍙屽垪瀵圭収甯冨眬 + 杩涘害鏉?+ 棰滆壊缂栫爜 + 鍝嶅簲寮忚璁?
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T20, T21, T22)
  - **Parallel Group**: Wave 4
  - **Blocks**: T24 (缁煎悎浠〃鐩樺寘鍚粡鍘嗗鐓?
  - **Blocked By**: T3 (ProgressBar shared component)

  **References**:

  **Pattern References**:
  - `components/shared/ProgressBar.tsx`锛圱3 浜у嚭锛夆€?杩涘害鏉＄粍浠跺鐢?

  **API/Type References**:
  - `types/resume.ts:ExperienceMatchItem` 鈥?{requirement, experiences, matchScore, suggestion}

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` 6.3 缁勪欢 C 鈥?缁忓巻鐩稿叧搴﹀鐓?wireframe

  **WHY Each Reference Matters**:
  - 璁捐鏂囨。 wireframe 灞曠ず浜嗗矖浣嶈姹?鈫愨啋 鐢ㄦ埛缁忓巻鐨勫弻鍒楀鐓ф牸寮?
  - ProgressBar 鎻愪緵涓€鑷寸殑杩涘害鏉¤瑙?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 缁忓巻瀵圭収姝ｇ‘娓叉煋
    Tool: Playwright
    Preconditions: 璇婃柇瀹屾垚
    Steps:
      1. 瀹氫綅缁忓巻瀵圭収鍖哄煙锛坰elector: `[data-testid="experience-match"]`锛?
      2. 鏂█澶氳瀵圭収鏁版嵁鍙
      3. 鏂█姣忚鍖呭惈锛氬矖浣嶈姹傛枃鏈€佸搴旂粡鍘嗐€佸尮閰嶅害杩涘害鏉°€佸缓璁?
      4. 鏂█ 0% 鍖归厤鐨勮鏄剧ず"鏈壘鍒扮浉鍏崇粡鍘?涓斾负绾㈣壊
    Expected Result: 鍙屽垪瀵圭収瀹屾暣娓叉煋锛岄鑹茬紪鐮佹纭?
    Evidence: .sisyphus/evidence/task-23-experience-match.png

  Scenario: 楂樺尮閰嶅害棰滆壊
    Tool: Playwright
    Steps:
      1. 鎵惧埌 matchScore 鈮?70% 鐨勮
      2. 鏂█杩涘害鏉′负缁胯壊锛圕SS class 鎴?style 妫€鏌ワ級
    Expected Result: 棰滆壊缂栫爜涓庨槇鍊间竴鑷?
    Evidence: .sisyphus/evidence/task-23-color-coding.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add experience match comparison component for diagnosis`
  - Files: `components/diagnosis/ExperienceMatch.tsx`

- [x] 24. 缁煎悎璇婃柇浠〃鐩橈紙缁勪欢 D锛? 甯冨眬鏁村悎

  **What to do**:
  - 鍒涘缓 `components/diagnosis/DiagnosisDashboard.tsx`锛氶《閮ㄦ眹鎬昏鍥?
  - 缁煎悎鍖归厤搴﹀ぇ鏁板瓧 + 杩涘害鏉★紙濡?"62%" + 褰╄壊杩涘害鏉★級
  - 馃搳 缁村害鍒嗘暟鍒楄〃锛堜笌璇勫垎鎶ュ憡绫讳技锛屾瘡缁村害涓€琛岃繘搴︽潯锛?
  - 馃幆 浼樺厛鏀硅繘椤瑰垪琛紙top 3 寤鸿锛屽甫搴忓彿锛?
  - 搴曢儴涓や釜 CTA 鎸夐挳锛歔馃挰 杩涘叆瀵硅瘽寮忎紭鍖朷 [馃摜 瀵煎嚭璇婃柇鎶ュ憡]
  - "杩涘叆瀵硅瘽寮忎紭鍖?锛氳烦杞埌 /resume/optimize锛岄鍔犺浇璇婃柇缁撴灉锛堣嚜鍔ㄥ～鍏呯畝鍘嗘暟鎹紝璺宠繃涓婁紶姝ラ锛?
  - "瀵煎嚭璇婃柇鎶ュ憡"锛氱敓鎴?PDF 鏍煎紡鐨勫畬鏁磋瘖鏂姤鍛婏紙澶嶇敤 T13 鐨?export service锛?
  - 鏁村悎甯冨眬锛欴iagnosisDashboard 鍦ㄩ《閮紝涓嬫柟 Tab 鍒囨崲锛氶浄杈惧浘(T21) / 鎶€鑳界煩闃?T22) / 缁忓巻瀵圭収(T23)

  **Must NOT do**:
  - 涓嶈鎶婃墍鏈夌粍浠跺爢鍦ㄤ竴璧凤紙鐢?Tab 鍒囨崲涓変釜璇︾粏瑙嗗浘锛?
  - 涓嶈涓㈠け"杩涘叆瀵硅瘽寮忎紭鍖?鐨勮烦杞姛鑳斤紙杩欐槸闂幆鐨勫叧閿級
  - 涓嶈璁╁鍑哄け璐ラ潤榛樺拷鐣ワ紙蹇呴』鏈夐敊璇彁绀猴級

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 甯冨眬鏁村悎 + 璺ㄩ〉璺宠浆甯︽暟鎹?+ Tab 绠＄悊 + PDF 瀵煎嚭闆嗘垚锛屾秹鍙婂缁勪欢鍗忚皟
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential (after T20-T23)
  - **Blocks**: T25 (璇婃柇鈫掍紭鍖栬烦杞緷璧栨椤甸潰)
  - **Blocked By**: T20 (璇婃柇杈撳叆), T21 (闆疯揪鍥?, T22 (鎶€鑳界煩闃?, T23 (缁忓巻瀵圭収), T13 (export service)

  **References**:

  **Pattern References**:
  - `components/diagnosis/MatchRadarChart.tsx`锛圱21 浜у嚭锛?
  - `components/diagnosis/SkillGapMatrix.tsx`锛圱22 浜у嚭锛?
  - `components/diagnosis/ExperienceMatch.tsx`锛圱23 浜у嚭锛?
  - `services/exportService.ts`锛圱13 浜у嚭锛夆€?PDF 瀵煎嚭澶嶇敤

  **API/Type References**:
  - `types/resume.ts:DiagnosisReport` 鈥?瀹屾暣璇婃柇鎶ュ憡鏁版嵁缁撴瀯

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` 6.3 缁勪欢 D + 6.4 鑺?鈥?缁煎悎浠〃鐩?wireframe 鍜岃瘖鏂悗琛旀帴

  **WHY Each Reference Matters**:
  - T21-T23 鏄笁涓瓙缁勪欢锛屾湰浠诲姟灏嗗畠浠粍鍚堝埌 Tab 甯冨眬涓?
  - 璁捐鏂囨。 6.4 鏄庣‘浜嗕袱涓嚭鍙ｏ紙杩涘叆浼樺寲 / 瀵煎嚭鎶ュ憡锛夌殑浜や簰

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 璇婃柇浠〃鐩樺畬鏁存覆鏌?
    Tool: Playwright
    Preconditions: 瀹屾垚璇婃柇娴佺▼
    Steps:
      1. 鏂█椤堕儴缁煎悎鍖归厤搴﹀垎鏁板拰杩涘害鏉″彲瑙侊紙selector: `[data-testid="overall-score"]`锛?
      2. 鏂█缁村害鍒嗘暟鍒楄〃鍙锛? 涓淮搴﹁繘搴︽潯锛?
      3. 鏂█浼樺厛鏀硅繘椤瑰垪琛ㄥ彲瑙侊紙鑷冲皯 1 鏉★級
      4. 鏂█涓や釜 CTA 鎸夐挳鍙
      5. 鐐瑰嚮"闆疯揪鍥?Tab 鈫?鏂█ MatchRadarChart 娓叉煋
      6. 鐐瑰嚮"鎶€鑳界煩闃?Tab 鈫?鏂█ SkillGapMatrix 娓叉煋
      7. 鐐瑰嚮"缁忓巻瀵圭収"Tab 鈫?鏂█ ExperienceMatch 娓叉煋
    Expected Result: 浠〃鐩?+ Tab 鍒囨崲瀹屾暣鍙敤
    Evidence: .sisyphus/evidence/task-24-dashboard.png

  Scenario: 璇婃柇鈫掍紭鍖栬烦杞?
    Tool: Playwright
    Steps:
      1. 鐐瑰嚮"馃挰 杩涘叆瀵硅瘽寮忎紭鍖?鎸夐挳
      2. 鏂█椤甸潰璺宠浆鍒?/resume/optimize
      3. 鏂█绠€鍘嗘暟鎹凡棰勫姞杞斤紙鍙充晶 ResumePreview 闈炵┖锛?
      4. 鏂█鏈樉绀轰笂浼犳楠わ紙璺宠繃浜嗘枃浠朵笂浼狅級
    Expected Result: 璺宠浆鎴愬姛锛岀畝鍘嗘暟鎹甫杩囧幓
    Evidence: .sisyphus/evidence/task-24-jump-to-optimize.png

  Scenario: 瀵煎嚭璇婃柇鎶ュ憡 PDF
    Tool: Playwright
    Steps:
      1. 鐐瑰嚮"馃摜 瀵煎嚭璇婃柇鎶ュ憡"鎸夐挳
      2. 鏂█娴忚鍣ㄨЕ鍙戞枃浠朵笅杞?
      3. 鏂█涓嬭浇鏂囦欢涓?.pdf 鏍煎紡
    Expected Result: PDF 璇婃柇鎶ュ憡涓嬭浇鎴愬姛
    Evidence: .sisyphus/evidence/task-24-export-pdf.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add comprehensive diagnosis dashboard with tab layout and export`
  - Files: `components/diagnosis/DiagnosisDashboard.tsx`, `pages/ResumeDiagnosePage.tsx`

- [x] 25. 璇婃柇 API 绔偣 + AI 鑱斿悎鍒嗘瀽

  **What to do**:
  - 鍒涘缓 `/api/resume/diagnose` 鍚庣绔偣
  - 鎺ユ敹锛氳В鏋愬悗鐨勭畝鍘?JSON + JD 鏂囨湰
  - 浣跨敤 diagnostician agent prompt锛圱5 浜у嚭锛夎皟鐢?LLM
  - AI 鎵ц锛氱畝鍘嗕笌 JD 鑱斿悎鍒嗘瀽锛岃緭鍑虹粨鏋勫寲 DiagnosisReport JSON
  - DiagnosisReport 鍖呭惈锛歰verallScore, dimensions[], skills{matched, weak, missing}, experienceMatches[], priorityImprovements[]
  - NLP 鎻愬彇 JD 鍏抽敭鎶€鑳姐€佽祫璐ㄨ姹傘€佺粡楠岃姹傦紝鐢熸垚鏍囧噯鍖?宀椾綅鐢诲儚"
  - 涓庣畝鍘嗙粨鏋勫寲鏁版嵁杩涜澶氱淮搴︽瘮瀵?
  - 纭繚 AI 杩斿洖鏍煎紡涓ユ牸绗﹀悎 types/resume.ts 瀹氫箟鐨?DiagnosisReport 绫诲瀷

  **Must NOT do**:
  - 涓嶈鍦ㄥ墠绔繘琛屽垎鏋愶紙鍏ㄩ儴鍦ㄥ悗绔畬鎴愶級
  - 涓嶈浣跨敤纭紪鐮佸尮閰嶉€昏緫锛堢敱 AI 鎵ц璇箟鍒嗘瀽锛?
  - 涓嶈蹇界暐 JD 涓虹┖鎴栨棤鏁堢殑鎯呭喌

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 娑夊強 AI prompt 璁捐銆佺粨鏋勫寲杈撳嚭瑙ｆ瀽銆佸缁村害鍒嗘瀽閫昏緫
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T20-T23)
  - **Parallel Group**: Wave 4
  - **Blocks**: T24 (浠〃鐩橀渶瑕?API 杩斿洖鐨勮瘖鏂暟鎹?
  - **Blocked By**: T4 (server API 鍩虹), T5 (diagnostician prompt)

  **References**:

  **Pattern References**:
  - `server/api.js:handleChat` 鈥?鐜版湁鐨?AI 璋冪敤妯″紡锛圫SE 娴佸紡銆侀敊璇鐞嗭級
  - `server/agents.js`锛圱5 浜у嚭 diagnostician prompt锛?

  **API/Type References**:
  - `types/resume.ts:DiagnosisReport` 鈥?杈撳嚭绫诲瀷瀹氫箟
  - `types/resume.ts:DiagnosisInput` 鈥?杈撳叆绫诲瀷瀹氫箟
  - `services/llmService.ts` 鈥?LLM 璋冪敤鏈嶅姟

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` 9.2 鑺?鈥?JD 鍒嗘瀽鎶€鏈柟妗?

  **WHY Each Reference Matters**:
  - 鐜版湁 handleChat 鏄?AI 璋冪敤鐨勫弬鑰冩ā寮忥紙璁よ瘉銆侀敊璇鐞嗐€佹祦寮忎紶杈擄級
  - diagnostician prompt 鍐冲畾 AI 鐨勫垎鏋愯川閲忓拰杈撳嚭鏍煎紡

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 璇婃柇 API 姝ｇ‘杩斿洖
    Tool: Bash (curl)
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/diagnose \
           -H "Content-Type: application/json" \
           -d '{"resumeData": {...test resume...}, "jobDescription": "We are looking for a Python developer with 3 years experience..."}'
      2. 鏂█ HTTP 200
      3. 鏂█ response JSON 鍖呭惈: overallScore (number 0-100), dimensions (array), skills.matched (array), skills.weak (array), skills.missing (array), experienceMatches (array), priorityImprovements (array)
    Expected Result: API 杩斿洖瀹屾暣 DiagnosisReport 缁撴瀯
    Evidence: .sisyphus/evidence/task-25-diagnose-api.txt

  Scenario: 鏃犳晥 JD 杈撳叆
    Tool: Bash (curl)
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/diagnose -H "Content-Type: application/json" -d '{"resumeData": {...}, "jobDescription": ""}'
      2. 鏂█ HTTP 400
      3. 鏂█ error message 鍖呭惈 "JD" 鐩稿叧鎻愮ず
    Expected Result: 400 閿欒锛屽弸濂芥彁绀?
    Evidence: .sisyphus/evidence/task-25-invalid-jd.txt
  ```

  **Commit**: YES
  - Message: `feat(api): add /api/resume/diagnose endpoint with AI joint analysis`
  - Files: `server/api.js`

- [x] 26. 鏇村妯℃澘 + 妯℃澘鑷畾涔夊熀纭€

  **What to do**:
  - 鍦ㄧ幇鏈?4 濂楁ā鏉匡紙T6 浜у嚭锛夊熀纭€涓婏紝娣诲姞 2 濂楁柊妯℃澘锛?
    - `MinimalistTemplate.tsx`锛氭瀬绠€椋庢牸锛屽ぇ閲忕暀鐧?
    - `CreativeTemplate.tsx`锛氬垱鎰忛鏍硷紝閫傚悎璁捐/甯傚満绫诲矖浣?
  - 妯℃澘鑷畾涔夊熀纭€锛氬厑璁哥敤鎴疯皟鏁撮鑹蹭富棰橈紙primary color picker锛?
  - 鍦?TemplateSelector 涓坊鍔犻鑹茶嚜瀹氫箟閫夐」
  - 妯℃澘绯荤粺娉ㄥ唽鏂版ā鏉匡紙鏇存柊 templates/index.ts 鐨?registry锛?

  **Must NOT do**:
  - 涓嶈瀹炵幇瀹屾暣鐨勬嫋鎷藉竷灞€鑷畾涔夛紙Phase 4+ 鍔熻兘锛屾湰闃舵鍙仛棰滆壊涓婚锛?
  - 涓嶈鐮村潖鐜版湁 4 濂楁ā鏉跨殑娓叉煋

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 鏂版ā鏉胯璁?+ 棰滆壊涓婚绯荤粺锛岀函瑙嗚浠诲姟
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T20-T25)
  - **Parallel Group**: Wave 4
  - **Blocks**: None
  - **Blocked By**: T6 (template system), T9 (TemplateSelector)

  **References**:

  **Pattern References**:
  - `components/templates/ClassicTemplate.tsx`锛圱6 浜у嚭锛夆€?妯℃澘缁勪欢鐨勬爣鍑嗗疄鐜版ā寮?
  - `components/templates/index.ts`锛圱6 浜у嚭锛夆€?妯℃澘娉ㄥ唽 registry

  **API/Type References**:
  - `types/resume.ts:TemplateConfig` 鈥?妯℃澘閰嶇疆绫诲瀷锛堝惈棰滆壊涓婚瀛楁锛?

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` Phase 3 鈥?"鏇村妯℃澘 + 妯℃澘鑷畾涔?

  **WHY Each Reference Matters**:
  - 鐜版湁妯℃澘鏄柊妯℃澘鐨勫疄鐜板弬鑰冿紝蹇呴』閬靛惊鐩稿悓鐨?props 鎺ュ彛鍜?registry 娉ㄥ唽鏂瑰紡

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 鏂版ā鏉垮湪閫夋嫨鍣ㄤ腑鍙
    Tool: Playwright
    Steps:
      1. 瀵艰埅鍒?/resume/generate
      2. 鏂█ TemplateSelector 鏄剧ず 6 涓ā鏉块€夐」锛堝師 4 + 鏂?2锛?
      3. 閫夋嫨"鏋佺畝椋庢牸"妯℃澘
      4. 鏂█鍙充晶棰勮鍒囨崲涓?MinimalistTemplate 娓叉煋
    Expected Result: 6 濂楁ā鏉垮彲閫夛紝棰勮姝ｇ‘
    Evidence: .sisyphus/evidence/task-26-new-templates.png

  Scenario: 棰滆壊涓婚鑷畾涔?
    Tool: Playwright
    Steps:
      1. 鍦?TemplateSelector 涓壘鍒伴鑹茶嚜瀹氫箟閫夐」
      2. 閫夋嫨钃濊壊涓婚
      3. 鏂█鍙充晶绠€鍘嗛瑙堢殑涓昏壊璋冨彉涓鸿摑鑹?
    Expected Result: 棰滆壊涓婚瀹炴椂鍒囨崲
    Evidence: .sisyphus/evidence/task-26-color-theme.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add 2 new templates and color theme customization`
  - Files: `components/templates/MinimalistTemplate.tsx`, `components/templates/CreativeTemplate.tsx`, `components/templates/index.ts`, `components/TemplateSelector.tsx`

### Wave 5 鈥?Phase 4 (i18n + 琛屼笟妯℃澘 + 鐗堟湰绠＄悊 + 鏁版嵁鍒嗘瀽)

- [x] 27. 澶氳瑷€鏀寔锛堜腑鑻辨枃绠€鍘嗭級

  **What to do**:
  - 鍒涘缓 `i18n/` 鐩綍锛屽疄鐜扮畝鏄?i18n 绯荤粺
  - `i18n/index.ts`锛歩18n provider + useI18n hook + 璇█鍒囨崲鍑芥暟
  - `i18n/zh-CN.json` 鍜?`i18n/en-US.json`锛歎I 鏂囨缈昏瘧鏂囦欢
  - 鍦ㄦ墍鏈夌畝鍘嗗伐鍧婇〉闈㈢殑 UI 鏂囨鏇挎崲涓?i18n key锛堝叆鍙ｉ〉銆佺敓鎴愰〉銆佷紭鍖栭〉銆佽瘖鏂〉锛?
  - 璇█鍒囨崲鍣ㄧ粍浠?`components/LanguageSwitch.tsx`锛氫腑/鑻卞垏鎹笅鎷?
  - AI agent prompt 鏍规嵁褰撳墠璇█璋冩暣锛堜腑鏂囩畝鍘嗙敤涓枃 prompt锛岃嫳鏂囩畝鍘嗙敤鑻辨枃 prompt锛?
  - 绠€鍘嗗唴瀹圭殑璇█涓?UI 璇█鐙珛锛堢敤鎴峰彲浠ョ敤涓枃 UI 鍐欒嫳鏂囩畝鍘嗭級

  **Must NOT do**:
  - 涓嶈浣跨敤閲嶉噺绾?i18n 搴擄紙react-i18next 绛夛紝浣跨敤杞婚噺鑷爺鏂规锛?
  - 涓嶈鍙炕璇戦儴鍒嗛〉闈紙绠€鍘嗗伐鍧婃墍鏈?UI 鏂囨閮借 i18n 鍖栵級
  - 涓嶈寮哄埗绠€鍘嗗唴瀹硅瑷€涓?UI 璇█涓€鑷?

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 璺ㄥ椤甸潰鎵归噺淇敼 + i18n 绯荤粺鎼缓 + agent prompt 鍒囨崲
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T28, T29, T30)
  - **Parallel Group**: Wave 5
  - **Blocks**: None
  - **Blocked By**: T2 (routing pages exist), T8-T24 (all pages exist)

  **References**:

  **Pattern References**:
  - 椤圭洰鐜版湁缁勪欢 鈥?闇€瑕侀亶鍘嗘墍鏈夌畝鍘嗗伐鍧婇〉闈㈢粍浠舵浛鎹㈢‖缂栫爜鏂囨

  **API/Type References**:
  - 闇€瑕佸垱寤? `i18n/zh-CN.json`, `i18n/en-US.json`, `i18n/index.ts`

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` Phase 4 鈥?"澶氳瑷€鏀寔锛堜腑鑻辨枃绠€鍘嗭級"

  **WHY Each Reference Matters**:
  - 鎵€鏈夐〉闈㈢粍浠舵槸 i18n 鏇挎崲鐨勭洰鏍囷紝闇€瑕侀€愪竴鎵弿纭紪鐮佹枃妗?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 鍒囨崲鍒拌嫳鏂?UI
    Tool: Playwright
    Steps:
      1. 瀵艰埅鍒?/resume
      2. 鎵惧埌璇█鍒囨崲鍣紙selector: `[data-testid="language-switch"]`锛?
      3. 鍒囨崲鍒?English
      4. 鏂█鍏ュ彛椤垫爣棰樺彉涓鸿嫳鏂囷紙濡?"AI Resume Workshop"锛?
      5. 鏂█涓変釜鍏ュ彛鍗＄墖鏍囬鍙樹负鑻辨枃
      6. 瀵艰埅鍒?/resume/generate 鈫?鏂█ UI 鏂囨涓鸿嫳鏂?
    Expected Result: 鍏ㄩ儴 UI 鍒囨崲涓鸿嫳鏂?
    Failure Indicators: 閮ㄥ垎鏂囨浠嶄负涓枃锛岀炕璇?key 娉勯湶锛堟樉绀?resume.title 鑰岄潪瀹為檯鏂囨锛?
    Evidence: .sisyphus/evidence/task-27-i18n-english.png

  Scenario: 涓枃 UI + 鑻辨枃绠€鍘?
    Tool: Playwright
    Steps:
      1. UI 璇█璁句负涓枃
      2. 鍦ㄧ敓鎴愭祦绋嬩腑鐢ㄨ嫳鏂囧洖绛旈棶棰?
      3. 鏂█鍙充晶绠€鍘嗗唴瀹逛负鑻辨枃锛屽乏渚?UI 涓轰腑鏂?
    Expected Result: UI 璇█鍜岀畝鍘嗗唴瀹硅瑷€鐙珛
    Evidence: .sisyphus/evidence/task-27-mixed-language.png
  ```

  **Commit**: YES
  - Message: `feat(i18n): add multi-language support with zh-CN and en-US`
  - Files: `i18n/index.ts`, `i18n/zh-CN.json`, `i18n/en-US.json`, `components/LanguageSwitch.tsx`, various pages

- [x] 28. 琛屼笟瀹氬埗鍖栨ā鏉夸笌鎻愰棶绛栫暐

  **What to do**:
  - 鍒涘缓琛屼笟閰嶇疆鏂囦欢 `config/industries.ts`锛氶瀹氫箟琛屼笟鍒楄〃锛堢鎶€銆侀噾铻嶃€佸尰鐤椼€佹暀鑲层€佸競鍦鸿惀閿€绛夛級
  - 姣忎釜琛屼笟閰嶇疆锛氭帹鑽愭ā鏉裤€佸叧閿妧鑳藉垪琛ㄣ€佸吀鍨嬪矖浣嶅悕绉般€佽涓氱壒瀹?prompt 琛ュ厖
  - 鍦ㄧ敓鎴愭祦绋嬬殑 Round 1锛堢洰鏍囧矖浣嶇‘璁わ級鍚庯紝鑷姩鍖归厤琛屼笟 鈫?鍔犺浇琛屼笟閰嶇疆
  - AI prompt 涓敞鍏ヨ涓氫笂涓嬫枃锛堝绉戞妧琛屼笟寮鸿皟鎶€鏈爤锛岄噾铻嶈涓氬己璋冨悎瑙勭粡楠岋級
  - TemplateSelector 涓樉绀鸿涓氭帹鑽愭爣绛撅紙濡?绉戞妧琛屼笟鎺ㄨ崘"锛?
  - 璇婃柇娴佺▼涓殑鎶€鑳藉尮閰嶄篃鍙傝€冭涓氬叧閿妧鑳藉垪琛?

  **Must NOT do**:
  - 涓嶈纭紪鐮佽涓氶€昏緫鍒扮粍浠朵腑锛堥厤缃┍鍔級
  - 涓嶈寮哄埗鐢ㄦ埛閫夋嫨琛屼笟锛堣嚜鍔ㄦ帹鏂?+ 鍙墜鍔ㄥ垏鎹級

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 閰嶇疆绯荤粺璁捐 + prompt 鍔ㄦ€佹敞鍏?+ 澶氶〉闈㈤泦鎴?
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T27, T29, T30)
  - **Parallel Group**: Wave 5
  - **Blocks**: None
  - **Blocked By**: T5 (agent prompts), T9 (TemplateSelector), T10 (info collection engine)

  **References**:

  **Pattern References**:
  - `server/agents.js`锛圱5 浜у嚭锛夆€?prompt 缁撴瀯锛岄渶瑕佺悊瑙ｅ浣曟敞鍏ヨ涓氫笂涓嬫枃
  - `constants.ts:AGENTS_CONFIG` 鈥?鐜版湁 agent 閰嶇疆妯″紡

  **API/Type References**:
  - 闇€瑕佸垱寤? `config/industries.ts` 鈥?IndustryConfig type

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` Phase 4 鈥?"琛屼笟瀹氬埗鍖栨ā鏉夸笌鎻愰棶绛栫暐"

  **WHY Each Reference Matters**:
  - agents.js 鐨?prompt 缁撴瀯鍐冲畾浜嗚涓氫笂涓嬫枃鐨勬敞鍏ユ柟寮?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 琛屼笟鑷姩鍖归厤
    Tool: Playwright
    Steps:
      1. 杩涘叆鐢熸垚娴佺▼锛岀洰鏍囧矖浣嶈緭鍏?鍓嶇寮€鍙戝伐绋嬪笀"
      2. 鏂█绯荤粺鑷姩鍖归厤"绉戞妧"琛屼笟
      3. 鏂█ TemplateSelector 鏄剧ず琛屼笟鎺ㄨ崘鏍囩
      4. 鏂█ AI 鍚庣画鎻愰棶鍖呭惈绉戞妧琛屼笟鐩稿叧鍐呭锛堝鎶€鏈爤闂锛?
    Expected Result: 琛屼笟鑷姩鎺ㄦ柇骞跺奖鍝嶅悗缁祦绋?
    Evidence: .sisyphus/evidence/task-28-industry-match.png

  Scenario: 琛屼笟閰嶇疆鏁版嵁瀹屾暣
    Tool: Bash (bun REPL)
    Steps:
      1. import { industries } from './config/industries'
      2. 鏂█鑷冲皯 5 涓涓氶厤缃瓨鍦?
      3. 鏂█姣忎釜閰嶇疆鍖呭惈 recommendedTemplates, keySkills, typicalRoles, promptContext
    Expected Result: 閰嶇疆缁撴瀯瀹屾暣
    Evidence: .sisyphus/evidence/task-28-industry-config.txt
  ```

  **Commit**: YES
  - Message: `feat(resume): add industry-specific templates and prompt strategies`
  - Files: `config/industries.ts`, `server/agents.js`, `components/TemplateSelector.tsx`

- [x] 29. 鐢ㄦ埛绠€鍘嗙増鏈鐞?

  **What to do**:
  - 鍒涘缓 `services/versionService.ts`锛氱畝鍘嗙増鏈鐞嗘湇鍔?
  - 浣跨敤 localStorage 瀛樺偍绠€鍘嗙増鏈巻鍙诧紙鍚庣画鍙縼绉诲埌鍚庣锛?
  - 姣忔"瀵煎嚭"鎴?閲嶅ぇ淇敼纭"鏃惰嚜鍔ㄥ垱寤虹増鏈揩鐓?
  - 鐗堟湰鍒楄〃 UI `components/VersionHistory.tsx`锛氭樉绀虹増鏈彿銆佸垱寤烘椂闂淬€佹憳瑕?
  - 鏀寔鍥炴函锛氱偣鍑诲巻鍙茬増鏈?鈫?鍙充晶棰勮鍒囨崲鍒拌鐗堟湰 鈫?鍙?鎭㈠姝ょ増鏈?
  - 鐗堟湰瀵规瘮锛氶€夋嫨涓や釜鐗堟湰 鈫?楂樹寒鏄剧ず宸紓锛堟枃鏈?diff锛?
  - 闆嗘垚鍒颁紭鍖?鐢熸垚椤甸潰鐨勪晶鏍忔垨宸ュ叿鏍?

  **Must NOT do**:
  - 涓嶈瀹炵幇鍚庣鐗堟湰瀛樺偍锛圥hase 4 鑼冨洿鍐呯敤 localStorage 鍗冲彲锛?
  - 涓嶈淇濆瓨鏃犻檺鐗堟湰锛堥檺鍒舵渶澶?20 涓増鏈紝瓒呭嚭 FIFO 娣樻卑锛?
  - 涓嶈涓㈠け褰撳墠缂栬緫涓殑鏈繚瀛樺唴瀹癸紙鍒囨崲鐗堟湰鍓嶆彁绀猴級

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 鐗堟湰绠＄悊鐘舵€佹満 + diff 绠楁硶 + localStorage 鎸佷箙鍖?+ 璺ㄩ〉闈㈤泦鎴?
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T27, T28, T30)
  - **Parallel Group**: Wave 5
  - **Blocks**: None
  - **Blocked By**: T11 (ResumePreview for version display), T13 (export triggers auto-version)

  **References**:

  **Pattern References**:
  - `services/llmService.ts` 鈥?鏈嶅姟灞傛ā寮忥紙singleton, state management锛?

  **API/Type References**:
  - `types/resume.ts:ResumeVersion` 鈥?{id, timestamp, resumeData, summary}

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` Phase 4 鈥?"鐢ㄦ埛绠€鍘嗙増鏈鐞?

  **WHY Each Reference Matters**:
  - llmService 灞曠ず浜嗘湇鍔″眰鐨勭粍缁囨ā寮忥紙瀵煎嚭鍑芥暟銆佺姸鎬佺鐞嗭級

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 鑷姩淇濆瓨鐗堟湰
    Tool: Playwright
    Steps:
      1. 鍦ㄧ敓鎴愭祦绋嬩腑瀹屾垚绠€鍘嗗埌鍙鍑虹姸鎬?
      2. 鐐瑰嚮"瀵煎嚭 PDF"
      3. 鎵撳紑鐗堟湰鍘嗗彶闈㈡澘锛坰elector: `[data-testid="version-history"]`锛?
      4. 鏂█鑷冲皯鏈?1 涓増鏈褰曪紙鍚椂闂存埑銆佺増鏈彿锛?
    Expected Result: 瀵煎嚭鏃惰嚜鍔ㄥ垱寤虹増鏈揩鐓?
    Evidence: .sisyphus/evidence/task-29-auto-version.png

  Scenario: 鍥炴函鍘嗗彶鐗堟湰
    Tool: Playwright
    Steps:
      1. 纭繚鏈?2+ 涓増鏈?
      2. 鐐瑰嚮杈冩棭鐨勭増鏈?
      3. 鏂█鍙充晶棰勮鍒囨崲涓鸿鐗堟湰鍐呭
      4. 鐐瑰嚮"鎭㈠姝ょ増鏈?
      5. 鏂█褰撳墠绠€鍘嗘暟鎹仮澶嶄负璇ョ増鏈?
    Expected Result: 鐗堟湰鍥炴函鍜屾仮澶嶆甯?
    Evidence: .sisyphus/evidence/task-29-version-restore.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add version management with localStorage persistence`
  - Files: `services/versionService.ts`, `components/VersionHistory.tsx`

- [x] 30. 鏁版嵁鍒嗘瀽浠〃鐩橈紙浜у搧渚э級

  **What to do**:
  - 鍒涘缓 `pages/ResumeAnalyticsPage.tsx`锛氫骇鍝佹暟鎹垎鏋愰〉闈?
  - 缁熻鎸囨爣锛堜粠 localStorage 鏀堕泦锛夛細
    - 鍚勫姛鑳戒娇鐢ㄦ鏁帮紙鐢熸垚/浼樺寲/璇婃柇锛?
    - 骞冲潎璇勫垎瓒嬪娍
    - 妯℃澘浣跨敤鍒嗗竷
    - 妯″紡鍋忓ソ锛堝崗浣?vs 鑷┚浣跨敤姣斾緥锛?
    - 瀵煎嚭鏍煎紡鍒嗗竷锛圥DF vs DOCX锛?
  - 浣跨敤鑷畾涔?SVG 鍥捐〃锛堟墿灞?JobRadar SVG 妯″紡锛夛細鏌辩姸鍥俱€侀ゼ鍥俱€佹姌绾垮浘
  - 鍦ㄥ叆鍙ｉ〉娣诲姞"馃搳 鏁版嵁鐪嬫澘"鍏ュ彛閾炬帴
  - 璺敱 `/resume/analytics`
  - 鍒涘缓 `services/analyticsService.ts`锛氭暟鎹噰闆嗗拰缁熻鏈嶅姟

  **Must NOT do**:
  - 涓嶈浣跨敤绗笁鏂瑰浘琛ㄥ簱锛堢户缁嚜瀹氫箟 SVG锛?
  - 涓嶈瀹炵幇鍚庣鏁版嵁瀛樺偍锛坙ocalStorage 鏀堕泦鍗冲彲锛?
  - 涓嶈杩借釜涓汉闅愮鏁版嵁锛堝彧缁熻鍖垮悕浣跨敤琛屼负锛?

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 澶氱 SVG 鍥捐〃锛堟煴鐘跺浘/楗煎浘/鎶樼嚎鍥撅級+ 浠〃鐩樺竷灞€璁捐
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T27, T28, T29)
  - **Parallel Group**: Wave 5
  - **Blocks**: None
  - **Blocked By**: T2 (routing), T8 (entry page for link)

  **References**:

  **Pattern References**:
  - `components/JobRadar.tsx` 鈥?SVG 鍥捐〃缁樺埗妯″紡锛堝潗鏍囪绠椼€佸姩鐢汇€佷氦浜掞級

  **API/Type References**:
  - 闇€瑕佸垱寤? `services/analyticsService.ts` 鈥?AnalyticsData type

  **External References**:
  - 璁捐鏂囨。 `doc/绠€鍘嗗伐鍧婁紭鍖栧崌绾х爺绌舵柟妗?md` Phase 4 鈥?"鏁版嵁鍒嗘瀽浠〃鐩橈紙浜у搧渚э級"

  **WHY Each Reference Matters**:
  - JobRadar 鏄墍鏈?SVG 鍥捐〃鐨勫弬鑰冭摑鏈?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 鏁版嵁浠〃鐩樻覆鏌?
    Tool: Playwright
    Preconditions: localStorage 鏈変娇鐢ㄨ褰?
    Steps:
      1. 瀵艰埅鍒?/resume/analytics
      2. 鏂█椤甸潰鏍囬鍙
      3. 鏂█鑷冲皯 3 绉嶅浘琛ㄥ彲瑙侊紙鏌辩姸鍥俱€侀ゼ鍥俱€佹姌绾垮浘涓殑浠绘剰 3 绉嶏級
      4. 鏂█缁熻鏁板瓧涓?localStorage 鏁版嵁涓€鑷?
    Expected Result: 鍥捐〃姝ｇ‘娓叉煋缁熻鏁版嵁
    Evidence: .sisyphus/evidence/task-30-analytics.png

  Scenario: 鍏ュ彛椤垫湁鏁版嵁鐪嬫澘閾炬帴
    Tool: Playwright
    Steps:
      1. 瀵艰埅鍒?/resume
      2. 鏂█"馃搳 鏁版嵁鐪嬫澘"閾炬帴鍙
      3. 鐐瑰嚮閾炬帴 鈫?鏂█璺宠浆鍒?/resume/analytics
    Expected Result: 浠庡叆鍙ｉ〉鍙埌杈炬暟鎹湅鏉?
    Evidence: .sisyphus/evidence/task-30-entry-link.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add product analytics dashboard with SVG charts`
  - Files: `pages/ResumeAnalyticsPage.tsx`, `services/analyticsService.ts`, `App.tsx`

### Wave 6 鈥?娴嬭瘯鍩虹璁炬柦 + 鏍稿績娴嬭瘯

- [x] 31. 娴嬭瘯鍩虹璁炬柦鎼缓

  **What to do**:
  - 瀹夎骞堕厤缃?vitest锛歚pnpm add -D vitest @testing-library/react @testing-library/jest-dom jsdom`
  - 鍒涘缓 `vitest.config.ts`锛氶厤缃?jsdom 鐜銆佽矾寰勫埆鍚嶃€乧overage 璁剧疆
  - 鍒涘缓 `test/setup.ts`锛氬叏灞€ test setup锛園testing-library/jest-dom matchers锛?
  - 鍦?`package.json` 娣诲姞 scripts锛歚"test": "vitest run"`, `"test:watch": "vitest"`, `"test:coverage": "vitest run --coverage"`
  - 鍒涘缓 `test/helpers/`锛氭祴璇曡緟鍔╁嚱鏁帮紙mockResumeData, mockDiagnosisReport, renderWithProviders锛?
  - 鍒涘缓 1 涓ず渚嬫祴璇?`test/smoke.test.ts` 楠岃瘉娴嬭瘯鍩虹璁炬柦姝ｅ父

  **Must NOT do**:
  - 涓嶈鍚屾椂瀹夎 jest 鍜?vitest锛堝彧鐢?vitest锛?
  - 涓嶈鎶婃祴璇曡緟鍔╁嚱鏁版斁鍦ㄥ悇鑷殑娴嬭瘯鏂囦欢涓紙闆嗕腑鍒?test/helpers/锛?

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 閰嶇疆鏂囦欢 + 渚濊禆瀹夎锛屽鏉傚害浣?
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO (鍚庣画娴嬭瘯浠诲姟渚濊禆姝ゅ熀纭€璁炬柦)
  - **Parallel Group**: Wave 6 first
  - **Blocks**: T32, T33, T34
  - **Blocked By**: All implementation waves complete

  **References**:

  **Pattern References**:
  - `vite.config.ts` 鈥?Vite 閰嶇疆锛寁itest 闇€瑕佸吋瀹?

  **External References**:
  - Vitest 瀹樻柟鏂囨。 鈥?閰嶇疆鍙傝€?

  **WHY Each Reference Matters**:
  - vitest.config.ts 闇€瑕佷笌 vite.config.ts 淇濇寔璺緞鍒悕绛夐厤缃竴鑷?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 娴嬭瘯鍩虹璁炬柦姝ｅ父杩愯
    Tool: Bash
    Steps:
      1. pnpm test -- test/smoke.test.ts
      2. 鏂█閫€鍑虹爜涓?0
      3. 鏂█杈撳嚭鍖呭惈 "1 passed"
    Expected Result: smoke test 閫氳繃
    Evidence: .sisyphus/evidence/task-31-smoke-test.txt

  Scenario: coverage 鍛戒护姝ｅ父
    Tool: Bash
    Steps:
      1. pnpm test:coverage
      2. 鏂█杈撳嚭鍖呭惈 coverage 鎶ュ憡
    Expected Result: coverage 鎶ュ憡鐢熸垚
    Evidence: .sisyphus/evidence/task-31-coverage.txt
  ```

  **Commit**: YES
  - Message: `test: add vitest infrastructure with testing-library setup`
  - Files: `vitest.config.ts`, `test/setup.ts`, `test/smoke.test.ts`, `test/helpers/`, `package.json`

- [x] 32. 鍚庣 API 娴嬭瘯

  **What to do**:
  - `test/api/upload.test.ts`锛氭祴璇?/api/resume/upload 绔偣
    - .docx 涓婁紶骞惰В鏋愪负 ResumeData JSON
    - .pdf 涓婁紶骞惰В鏋?
    - 鏃犳晥鏂囦欢鏍煎紡杩斿洖 400
    - 瓒呭ぇ鏂囦欢鎷掔粷
  - `test/api/score.test.ts`锛氭祴璇?/api/resume/score 绔偣
    - 姝ｅ父璇勫垎璇锋眰杩斿洖 5 缁村害璇勫垎
    - 绌?resumeData 杩斿洖 400
  - `test/api/diagnose.test.ts`锛氭祴璇?/api/resume/diagnose 绔偣
    - 姝ｅ父璇婃柇璇锋眰杩斿洖 DiagnosisReport
    - 绌?JD 杩斿洖 400
  - Mock LLM 鏈嶅姟锛堥伩鍏嶅疄闄?API 璋冪敤锛夛紝浣跨敤鍥哄畾 JSON 鍝嶅簲

  **Must NOT do**:
  - 涓嶈渚濊禆鐪熷疄 LLM API锛堝叏閮?mock锛?
  - 涓嶈璺宠繃閿欒鍦烘櫙娴嬭瘯

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 澶氫釜 API 绔偣娴嬭瘯 + mock 鏈嶅姟璁剧疆
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T33, T34)
  - **Parallel Group**: Wave 6 (after T31)
  - **Blocks**: None
  - **Blocked By**: T31 (test infrastructure)

  **References**:

  **Pattern References**:
  - `server/api.js` 鈥?鎵€鏈?API 绔偣鐨勫疄鐜?

  **API/Type References**:
  - `types/resume.ts` 鈥?鎵€鏈夎姹?鍝嶅簲绫诲瀷

  **WHY Each Reference Matters**:
  - API 瀹炵幇鍐冲畾浜嗘祴璇曠殑璇锋眰鏍煎紡鍜岄鏈熷搷搴?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: API 娴嬭瘯鍏ㄩ儴閫氳繃
    Tool: Bash
    Steps:
      1. pnpm test -- test/api/
      2. 鏂█閫€鍑虹爜涓?0
      3. 鏂█鎵€鏈夋祴璇曢€氳繃锛? failures锛?
    Expected Result: API 娴嬭瘯鍏ㄧ豢
    Evidence: .sisyphus/evidence/task-32-api-tests.txt
  ```

  **Commit**: YES
  - Message: `test: add API endpoint tests for upload, score, and diagnose`
  - Files: `test/api/upload.test.ts`, `test/api/score.test.ts`, `test/api/diagnose.test.ts`

- [x] 33. 鍓嶇缁勪欢娴嬭瘯

  **What to do**:
  - `test/components/ScoreReport.test.tsx`锛氳瘎鍒嗘姤鍛婄粍浠舵覆鏌撴祴璇?
    - 5 缁村害閮芥覆鏌?
    - 缁煎悎璇勫垎鏄剧ず姝ｇ‘
    - "寮€濮嬮€愭潯浼樺寲"鎸夐挳鍙偣鍑?
  - `test/components/SkillGapMatrix.test.tsx`锛氭妧鑳界煩闃垫覆鏌撴祴璇?
    - 涓夌粍锛堝尮閰?寮?缂哄け锛夋纭覆鏌?
    - 绌虹粍姝ｇ‘澶勭悊
  - `test/components/MatchRadarChart.test.tsx`锛氶浄杈惧浘娓叉煋娴嬭瘯
    - SVG 鍏冪礌瀛樺湪
    - 鍙屽眰澶氳竟褰㈠瓨鍦?
  - `test/components/ModeToggle.test.tsx`锛氭ā寮忓垏鎹㈡祴璇?
    - 鍒囨崲瑙﹀彂纭
    - 纭鍚庣姸鎬佹敼鍙?
  - 浣跨敤 test/helpers/ 鐨?mock data 鍜?renderWithProviders

  **Must NOT do**:
  - 涓嶈娴嬭瘯瀹炵幇缁嗚妭锛堟祴璇曡涓鸿€岄潪鍐呴儴鐘舵€侊級
  - 涓嶈渚濊禆 snapshot 娴嬭瘯锛堢敤 assertion 娴嬭瘯锛?

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 澶氱粍浠舵祴璇?+ testing-library 妯″紡
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T32, T34)
  - **Parallel Group**: Wave 6 (after T31)
  - **Blocks**: None
  - **Blocked By**: T31 (test infrastructure)

  **References**:

  **Pattern References**:
  - `test/helpers/` (T31 浜у嚭) 鈥?renderWithProviders, mock data

  **API/Type References**:
  - 鍚勭粍浠剁殑 props 鎺ュ彛

  **WHY Each Reference Matters**:
  - 娴嬭瘯杈呭姪鍑芥暟纭繚娴嬭瘯涔嬮棿鐨勪竴鑷存€?

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 缁勪欢娴嬭瘯鍏ㄩ儴閫氳繃
    Tool: Bash
    Steps:
      1. pnpm test -- test/components/
      2. 鏂█閫€鍑虹爜涓?0
      3. 鏂█鎵€鏈夋祴璇曢€氳繃
    Expected Result: 缁勪欢娴嬭瘯鍏ㄧ豢
    Evidence: .sisyphus/evidence/task-33-component-tests.txt
  ```

  **Commit**: YES
  - Message: `test: add component tests for ScoreReport, SkillGapMatrix, RadarChart, ModeToggle`
  - Files: `test/components/*.test.tsx`

- [x] 34. E2E 娴嬭瘯锛堟牳蹇冩祦绋嬶級

  **What to do**:
  - 瀹夎 Playwright锛歚pnpm add -D @playwright/test`锛宍npx playwright install chromium`
  - 鍒涘缓 `playwright.config.ts`锛氶厤缃?baseURL銆亀ebServer 鍚姩鍛戒护
  - `test/e2e/generate-flow.spec.ts`锛氱敓鎴愭祦绋?E2E
    - 鍏ュ彛椤?鈫?閫夋嫨"AI 绠€鍘嗙敓鎴? 鈫?妯℃澘閫夋嫨 鈫?瀵硅瘽 鈫?鍙充晶棰勮鏇存柊
  - `test/e2e/optimize-flow.spec.ts`锛氫紭鍖栨祦绋?E2E
    - 鍏ュ彛椤?鈫?閫夋嫨"AI 绠€鍘嗕紭鍖? 鈫?涓婁紶鏂囦欢 鈫?璇勫垎鎶ュ憡 鈫?閫愭潯浼樺寲
  - `test/e2e/diagnose-flow.spec.ts`锛氳瘖鏂祦绋?E2E
    - 鍏ュ彛椤?鈫?閫夋嫨"AI 绠€鍘嗚瘖鏂? 鈫?涓婁紶+JD 鈫?鍙鍖栨姤鍛?
  - 鎵€鏈?E2E 娴嬭瘯 mock LLM API 鍝嶅簲锛堜娇鐢?Playwright route handler锛?

  **Must NOT do**:
  - 涓嶈渚濊禆鐪熷疄 LLM API锛堜娇鐢?Playwright 鐨?route mock锛?
  - 涓嶈娴嬭瘯鎵€鏈夌粏鑺傦紙鍙祴璇曟牳蹇?happy path 娴佺▼锛?

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: E2E 娴嬭瘯缂栧啓 + Playwright 閰嶇疆 + 澶氭祦绋嬭鐩?
  - **Skills**: [`playwright`]
    - `playwright`: E2E 娴嬭瘯缂栧啓鐨勭洿鎺ユ妧鑳?

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T32, T33)
  - **Parallel Group**: Wave 6 (after T31)
  - **Blocks**: None
  - **Blocked By**: T31 (test infrastructure), all implementation tasks

  **References**:

  **Pattern References**:
  - 鎵€鏈夐〉闈㈢粍浠?鈥?E2E 娴嬭瘯鐨勭洰鏍囬〉闈?

  **External References**:
  - Playwright 瀹樻柟鏂囨。 鈥?API 鍜岄厤缃弬鑰?

  **WHY Each Reference Matters**:
  - 椤甸潰缁勪欢鐨?data-testid 灞炴€ф槸 E2E 閫夋嫨鍣ㄧ殑渚濇嵁

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: E2E 娴嬭瘯鍏ㄩ儴閫氳繃
    Tool: Bash
    Steps:
      1. pnpm exec playwright test
      2. 鏂█閫€鍑虹爜涓?0
      3. 鏂█鎵€鏈夋祴璇曢€氳繃
    Expected Result: E2E 娴嬭瘯鍏ㄧ豢
    Evidence: .sisyphus/evidence/task-34-e2e-tests.txt

  Scenario: E2E 娴嬭瘯瑕嗙洊涓夋潯鏍稿績娴佺▼
    Tool: Bash
    Steps:
      1. ls test/e2e/
      2. 鏂█瀛樺湪 generate-flow.spec.ts, optimize-flow.spec.ts, diagnose-flow.spec.ts
    Expected Result: 涓変釜娴佺▼娴嬭瘯鏂囦欢瀛樺湪
    Evidence: .sisyphus/evidence/task-34-e2e-files.txt
  ```

  **Commit**: YES
  - Message: `test: add Playwright E2E tests for generate, optimize, and diagnose flows`
  - Files: `playwright.config.ts`, `test/e2e/*.spec.ts`, `package.json`

---

## Final Verification Wave (MANDATORY 鈥?after ALL implementation tasks)

> 4 review agents run in PARALLEL. ALL must APPROVE. Present consolidated results to user and get explicit "okay" before completing.

- [x] F1. **Plan Compliance Audit** 鈥?`oracle`
  Read the plan end-to-end. For each "Must Have": verify implementation exists (read file, curl endpoint, run command). For each "Must NOT Have": search codebase for forbidden patterns (pdf-parse import, unsanitized mammoth output, main-thread PDF parsing). Check evidence files exist in .sisyphus/evidence/. Compare deliverables against plan.
  Output: `Must Have [N/N] | Must NOT Have [N/N] | Tasks [N/N] | VERDICT: APPROVE/REJECT`

- [x] F2. **Code Quality Review** 鈥?`unspecified-high`
  Run `tsc --noEmit` + `pnpm test`. Review all changed/new files for: `as any`/`@ts-ignore`, empty catches, console.log in prod, commented-out code, unused imports. Check AI slop: excessive comments, over-abstraction, generic names. Verify DOMPurify sanitization on mammoth output. Verify pdfjs-dist used (NOT pdf-parse).
  Output: `Build [PASS/FAIL] | Tests [N pass/N fail] | Files [N clean/N issues] | VERDICT`

- [x] F3. **Real Manual QA** 鈥?`unspecified-high` (+ `playwright` skill)
  Start from clean state. Test all 3 entry paths (generate/optimize/diagnose). Upload test .docx and .pdf files. Verify Chinese character parsing. Test dual mode switching. Test scoring report. Test diagnostic visualizations. Test PDF export. Test i18n switching. Save evidence to `.sisyphus/evidence/final-qa/`.
  Output: `Scenarios [N/N pass] | Integration [N/N] | Edge Cases [N tested] | VERDICT`

- [x] F4. **Scope Fidelity Check** 鈥?`deep`
  For each task: read "What to do", read actual diff. Verify 1:1 compliance. Check "Must NOT do" compliance. Detect cross-task contamination. Flag unaccounted changes. Verify no pdf-parse usage, no unsanitized HTML rendering, no main-thread parsing.
  Output: `Tasks [N/N compliant] | Contamination [CLEAN/N issues] | Unaccounted [CLEAN/N files] | VERDICT`

---

## Commit Strategy

| Wave | Commit | Message | Files |
|------|--------|---------|-------|
| 1 | C1 | `feat(resume): add structured JSON schema and TypeScript types` | types.ts, types/resume.ts |
| 1 | C2 | `feat(resume): add nested routing and entry page skeleton` | App.tsx, pages/Resume*.tsx |
| 1 | C3 | `feat(ui): add shared components (Toggle, ProgressBar, FileUpload, ScoreCard)` | components/shared/*.tsx |
| 1 | C4 | `feat(api): add file upload endpoint with mammoth + pdfjs-dist parsing` | server/api.js, server/resumeParser.js |
| 1 | C5 | `feat(ai): add resume generator/optimizer/diagnostician agent prompts` | server/agents.js |
| 1 | C6 | `feat(resume): add React resume template system (4 templates)` | components/templates/*.tsx |
| 1 | C7 | `feat(resume): add co-pilot/auto-pilot mode state management` | services/llmService.ts, types.ts |
| 2 | C8 | `feat(resume): add card-based entry selection page` | pages/ResumeEntryPage.tsx |
| 2 | C9 | `feat(resume): add template selector component` | components/TemplateSelector.tsx |
| 2 | C10 | `feat(resume): add conversational info collection engine` | pages/ResumeGeneratePage.tsx |
| 2 | C11 | `feat(resume): add real-time resume renderer (JSON鈫抰emplate鈫抪review)` | components/ResumePreview.tsx |
| 2 | C12 | `feat(resume): add STAR/XYZ rewriting + basic ATS scoring engine` | server/scoringEngine.js |
| 2 | C13 | `feat(resume): add PDF + DOCX export service` | services/exportService.ts |
| 3 | C14 | `feat(resume): add upload鈫抪arse鈫抮ender optimization flow` | pages/ResumeOptimizePage.tsx |
| 3 | C15 | `feat(resume): add 5-dimension score report component and API` | components/ScoreReport.tsx, server/api.js |
| 3 | C16 | `feat(resume): add item-by-item optimization with accept/edit/skip` | pages/ResumeOptimizePage.tsx, components/SuggestionCard.tsx |
| 3 | C17 | `feat(resume): add co-pilot/auto-pilot mode toggle` | components/ModeToggle.tsx |
| 3 | C18 | `feat(resume): add auto-pilot execution with modification log` | components/ModificationLog.tsx |
| 3 | C19 | `feat(resume): add smart mode recommendation on consecutive accepts` | pages/ResumeOptimizePage.tsx |
| 4 | C20 | `feat(resume): add diagnosis input page with upload and JD entry` | pages/ResumeDiagnosePage.tsx, server/api.js |
| 4 | C21 | `feat(resume): add match radar chart SVG component` | components/diagnosis/MatchRadarChart.tsx |
| 4 | C22 | `feat(resume): add skill gap matrix component` | components/diagnosis/SkillGapMatrix.tsx |
| 4 | C23 | `feat(resume): add experience match comparison component` | components/diagnosis/ExperienceMatch.tsx |
| 4 | C24 | `feat(resume): add diagnosis dashboard with tabs and export` | components/diagnosis/DiagnosisDashboard.tsx |
| 4 | C25 | `feat(api): add /api/resume/diagnose endpoint` | server/api.js |
| 4 | C26 | `feat(resume): add 2 new templates and color customization` | components/templates/*.tsx |
| 5 | C27 | `feat(i18n): add multi-language support zh-CN and en-US` | i18n/*, components/LanguageSwitch.tsx |
| 5 | C28 | `feat(resume): add industry-specific templates and prompts` | config/industries.ts, server/agents.js |
| 5 | C29 | `feat(resume): add version management with localStorage` | services/versionService.ts, components/VersionHistory.tsx |
| 5 | C30 | `feat(resume): add product analytics dashboard` | pages/ResumeAnalyticsPage.tsx, services/analyticsService.ts |
| 6 | C31 | `test: add vitest infrastructure with testing-library setup` | vitest.config.ts, test/setup.ts |
| 6 | C32 | `test: add API endpoint tests for upload, score, diagnose` | test/api/*.test.ts |
| 6 | C33 | `test: add component tests for key UI components` | test/components/*.test.tsx |
| 6 | C34 | `test: add Playwright E2E tests for core flows` | playwright.config.ts, test/e2e/*.spec.ts |

---

## Success Criteria

### Verification Commands
```bash
pnpm run dev           # Expected: 鍓嶅悗绔甯稿惎鍔?
pnpm test              # Expected: 鍏ㄩ儴娴嬭瘯閫氳繃
curl http://localhost:3001/api/resume/upload -F "file=@test.docx"  # Expected: 200 + parsed JSON
```

### Final Checklist
- [x] 涓夐€変竴鍏ュ彛椤垫甯告覆鏌擄紝涓変釜鍏ュ彛鍧囧彲瀵艰埅
- [x] AI 绠€鍘嗙敓鎴愬畬鏁存祦绋嬪彲鐢紙妯℃澘閫夋嫨鈫掑璇濃啋瀹炴椂棰勮鈫掑鍑猴級
- [x] AI 绠€鍘嗕紭鍖栧畬鏁存祦绋嬪彲鐢紙涓婁紶鈫掕瘎鍒嗘姤鍛娾啋閫愭潯浼樺寲锛?
- [x] AI 绠€鍘嗚瘖鏂畬鏁存祦绋嬪彲鐢紙涓婁紶+JD鈫掑彲瑙嗗寲鎶ュ憡鈫掑鍑猴級
- [x] 鍙屾ā寮忓垏鎹㈡甯革紙鍗忎綔鉄疯嚜椹撅級
- [x] 鏅鸿兘妯″紡鎺ㄨ崘鍦ㄨ繛缁?3 娆″悓鎰忓悗瑙﹀彂
- [x] 涓枃 .docx 鍜?.pdf 姝ｇ‘瑙ｆ瀽
- [x] mammoth 杈撳嚭宸?DOMPurify 娑堟瘨
- [x] 鏈娇鐢?pdf-parse锛堜娇鐢?pdfjs-dist锛?
- [x] 澶氳瑷€鍒囨崲姝ｅ父
- [x] 绠€鍘嗙増鏈彲淇濆瓨/鍥炴函
- [x] 鍏ㄩ儴娴嬭瘯閫氳繃

