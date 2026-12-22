# 《星之奶比：阳光奶酪湾》宏伟开放世界大地图生图提示词库（EPIC_CONCEPT_PROMPTS v2）

> **核心升级（解决“场景太小、像桌游微缩盆景、细节少”）**：
> 让 AI 画出**真正宏伟、复杂、可探索的超大游戏地图**，必须删掉 `miniature / tiny diorama` 这类把世界缩小的词，改用 **4 个大世界尺度杠杆**：
> 1. **强比例参照物（Scale Anchor）**：把主角缩到极小放在前景悬崖观景台，或者在画面里放入密布的石阶、房屋、码头、拱桥、栈道与帆船，瞬间撑开数百米的大地图尺度；
> 2. **多海拔立体层叠（Verticality）**：海岸浅滩与水下遗迹（-5m）→ 港镇与石桥（0~15m）→ 瀑布悬崖梯田与风车高台（20~50m）→ 云端神庙卫城与浮空岛（80m+）；
> 3. **高密度叙事建筑与路网**：明确写出蜿蜒石板路、多层石拱高架桥、数十栋错落红瓦小屋、集市遮阳棚、瀑布水系、水下沉没遗迹，彻底告别“空旷草坪摆三个道具”；
> 4. **超宽画幅与大气透视**：全景图优先用 `21:9`，明确要求远景群山/浮空岛退入青蓝空气雾（`atmospheric blue distance`），拉出史诗纵深。

---

## 提示词 1：超宽屏（21:9）宏伟开放世界群岛大地图全景（总蓝图）

```text
Truly colossal, breathtakingly grand and intricately detailed 3D open-world game map panorama, ultra-wide epic aerial vista inspired by Super Mario Odyssey Seaside Kingdom, Kirby and the Forgotten Land, and Slackwater crystal-clear water optics. A vast, sprawling multi-region coastal archipelago stretching all the way to a misty sunlit horizon, designed at massive playable open-world scale with dramatic size contrast. Lush multi-tiered emerald terraced cliffs with cascading white waterfalls pouring into vast transparent turquoise-to-deep-teal bays (#2CF2FF to #0D4F5C) revealing submerged stone ruins, glowing sandy shoals, dancing caustics, schools of tiny orange fish, and sharp stepped white sunlight sparkles. Packed with rich interconnected zones and dense landmarks: a bustling sunlit harbor town with dozens of colorful rounded terracotta-roofed cottages, striped market stalls, winding cobblestone staircases, wooden piers, moored sailboats and tiny rowboats; a giant monumental golden Cheese Archway gateway; long arched stone viaducts and a shimmering pastel rainbow sky-bridge spanning across turquoise channels; a vibrant terraced plaza with fountains and retro vending kiosks; towering highland mesas covered in pine forests, giant red bounce mushrooms, spinning wooden windmills, and cliffside trails; a colossal yellow-and-white striped Cheese Lighthouse standing on a dramatic rocky cape; and crowning the distant misty peaks, an immense ancient Starlight Acropolis Temple Arena with towering marble columns, floating sky-islands, drifting volumetric cloud banks, and several colorful hot-air balloons and seabirds in a radiant azure sky (#38A8FF to #8CE0FF). Rich environmental storytelling, dense walkable architecture, warm golden sunlight with cool blue-violet shadows (zero black shadows, zero black outlines), crisp stylized Nintendo 3D game world aesthetic, no text, no UI.
```

---

## 提示词 2：前景主角俯瞰大世界（16:9 宏伟探索视角 & 尺度标尺图）

```text
Epic, grand-scale 3D open-world adventure game concept art, dramatic wide-angle elevated viewpoint inspired by Super Mario Odyssey, Kirby and the Forgotten Land, and Slackwater transparent water. In the immediate lower-left foreground on a detailed sunlit stone cliff balcony with wooden railings, lanterns, and lush grass, a tiny cute mango-yellow stylized frog hero gazes out—creating breathtaking sense of massive world scale. Stretching far below and across the entire frame is an immense, richly detailed coastal kingdom: crystal-clear layered emerald-to-deep-teal harbor waters (#1A7A7E to #0D4F5C) with visible sunken marble aqueducts, glowing shallow sandbars, dancing sunlight caustics, crisp white stepped water glints, wooden docks, lily pad coves, and little wooden boats leaving white wake trails. Cascading down dramatic multi-level rocky cliffs is a dense, lively seaside village with terraced plazas, stone arches, colorful rounded roofs, awnings, waterfalls plunging into the bay, winding bridges, hillside windmills, and dense stylized trees. Rising majestically in the atmospheric blue distance across the sea is a colossal ancient Starlight Sky-Temple Citadel with massive fluted pillars, glowing cyan-gold star rings, a towering striped cheese lighthouse, floating cloud islands, and warm sunbeams piercing through fluffy clouds. Dense architectural complexity, rich exploration paths, warm sunlight with cool blue-violet shadows, zero black outlines, clean stylized 3D game engine aesthetic, no text, no UI.
```

---

## 提示词 3：黄昏/夜间史诗港口与云端神庙决战全景（16:9 大地图光影对比）

```text
Colossal stylized 3D open-world game vista at golden-hour dusk, grand wide-angle panoramic scale inspired by Super Mario Odyssey and Slackwater. Looking across a vast deep indigo-teal bay (#09283B) shimmering with amber-gold stepped sunset reflections and glowing underwater bioluminescent ruins. Hundreds of warm golden lanterns illuminate a sprawling terraced cliffside harbor town, stone viaducts, wooden piers, bobbing boats, and cascading waterfalls glowing in sunset light. High above the sea clouds rises an immense ancient Starlight Temple Citadel ringed by towering rune-carved columns, glowing cyan-gold star gates, and cosmic violet-amber twilight rays (#FFA952 colliding with #9B4DFF and #2CF2FF). Massive playable world scale, dense architectural silhouettes, warm-vs-cool lighting drama, zero black outlines, no text, no UI.
```

---

## 提示词 4：单体巨型地标 3D 建模三视图通用模板（喂给 Antigravity / Tripo / Blender）

> 把 `[地标描述]` 替换成要单独建 `.glb` 的巨型地标（例如：`a colossal yellow-and-white striped cheese lighthouse fortress on a tiered sea cliff with spiral stone stairs and wooden dock`）：

```text
Clean 3D game asset turnaround sheet (front view, 3/4 perspective view, side view) of [地标描述], stylized Nintendo Super Mario Odyssey and Kirby 3D architecture aesthetic. Rich multi-part modular geometry with smooth beveled edges, warm sunlit stone and matte-lacquer shading, cool blue-violet ambient shadows, zero black outlines, isolated on a clean neutral warm cream studio background (#FAF6EA), clear architectural details designed for Blender 3D modeling and image-to-3D conversion, no text labels.
```
