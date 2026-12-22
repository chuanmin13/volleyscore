# 節慶主題計劃（聖誕 + 跨年）

## 目標與範圍

生效區間：**2026/12/22 – 2027/1/3**（聖誕＋跨年）。

這次範圍：
1. 瀏覽器分頁 icon 依日期換成節慶版
2. 抽籤翻牌背面 emoji 依日期換成節慶版
3. 全站配色套用 [Holly & Pine](https://funnelgraphic.com/christmas-color-palettes/) 色盤
4. 計分卡片加「積雪」視覺效果
5. Landing 角落聖誕樹吉祥物（點擊樹頂星星變小鳥飛一圈）
6. 當局比賽結束時的煙火效果
7. 抽籤 Modal 節慶裝飾（右上角聖誕帽）

不在這次範圍（之後另開）：
- PWA 安裝後的桌面圖示（build time 產生，裝置上不會自動換，投入產出比低）
- 農曆新年款式（2027/1/30 – 2/14，配色與素材另外討論）

---

## 現況架構（相關程式碼）

| 項目 | 檔案 | 說明 |
|------|------|------|
| 主題色變數 | `src/style.css:5-20` | `--bg` `--bg-dark` `--bg-gradient` `--accent` `--accent-fg` `--energy` `--warm` 等，全站元件皆透過這組變數上色 |
| 分頁 icon | `index.html:20` | `<link rel="shortcut icon" href="/scoreCalc-icon.svg">`，build time 寫死 |
| 抽籤翻牌背面裝飾 | `src/components/DrawTeams/drawEngine.js:7-14` | `BACK_EMOJIS` 陣列，隨機洗牌後分配給每張牌 |
| 計分卡片 | `src/components/ScoreBoard/index.jsx:333-336`、`src/style.css:156-164` | `.score-card` 背景色是**球隊自訂色**（inline style `teams[hostColor/guestColor]`），不是走 `--bg` 變數，所以套色無法直接改背景，只能用疊加圖層（偽元素）呈現積雪 |

---

## 設計方案

### 1. 配色（Holly & Pine）

| CSS 變數 | 原值 | 節慶值 | 用途 |
|---|---|---|---|
| `--bg` | `#485696` | `#214D3A`（Pine） | 主背景 |
| `--bg-dark` | `#2e3a6e` | `#262626`（Charcoal） | 漸層深色端、modal 背景 |
| `--bg-gradient` | 藍→深藍 | `linear-gradient(to bottom, #214D3A 0%, #1a3a2d 55%, #262626 100%)` | 全域背景漸層 |
| `--bg-surface` | `rgba(46,58,110,.8)` | `rgba(38,38,38,.8)` | 半透明面板底色 |
| `--text` | `#e7e7e7` | `#FFF5E6`（Cream） | 主要文字 |
| `--text-muted` | `rgba(231,231,231,.55)` | `rgba(255,245,230,.55)` | 次要文字 |
| `--accent` | `#f9c784` | `#C59A48`（Gold-Toned） | 主按鈕、標題（`.landing-title` 直接吃這個變數，不用改） |
| `--accent-fg` | `#2e3a6e` | `#262626`（Charcoal） | 主按鈕文字（Gold 底配深字，對比足夠） |
| `--energy` | `#f24c00` | `#A52A3A`（Cranberry） | 扣分／警示用色，維持「強調色」的語意角色 |
| `--energy-fg` | `#fff` | `#FFF5E6` | 配 Cranberry 的文字 |
| `--warm` | `#fc7a1e` | `#C59A48` | 與 accent 共用，次要強調 |
| `--border` / `--border-mid` | 以 `--text` 為底的 rgba | 改以 Cream 為底的 rgba，透明度不變 | 分隔線 |

套用方式：在 `<body>` 加一個 `theme-christmas` class，`src/style.css` 新增 `body.theme-christmas { ... }` 區塊覆寫上表變數，**不動 `:root` 預設值**，節慶期間結束即自動退回原色。

### 2. 分頁 icon 換季

新增 `public/favicon-christmas.svg`（沿用 `scoreCalc-icon.svg` 的圖形，疊加簡單裝飾，例如金色緞帶或雪花，不需要吉祥物）。`main.jsx` 掛載時依日期判斷，是的話用 JS 把 `<link rel="shortcut icon">` 的 `href` 換成節慶版。

### 3. 抽籤翻牌背面 emoji 換季

`BACK_EMOJIS` 改成依日期選池：節慶期間使用 `BACK_EMOJIS_CHRISTMAS = ['🎄','🎅','⛄','🎁','🔔','❄️', ...]`，非節慶期間維持原陣列不變。

### 4. 計分卡片積雪效果

`.score-card` 背景是球隊自訂色，用 `::before` 偽元素在卡片**上緣**疊一層不規則的白色雪堆剪影（`clip-path: polygon(...)` 或多個 `radial-gradient` 堆疊營造鋸齒/波浪的雪堆邊緣），高度約 14–18px，`background: rgba(255,255,255,.92)` 左右。

需要的樣式調整：
- `.score-card` 加 `position: relative; overflow: hidden;`（只在 `.theme-christmas` 下加，避免影響其他 10 個月的樣式）
- 偽元素定位 `top: 0; left: 0; right: 0;`，確保不蓋到 `.team-name` 文字（必要時把雪堆高度/team-name padding 一起微調）

**實作後的調整**：
- 第一版用 `clip-path` 鋸齒三角形做在卡片上緣，反饋太尖、太規律，改貼到下緣。
- 第二版改用 9 個不同半徑的硬邊 `radial-gradient(circle ...)` 疊成一排雪堆，反饋還是不夠簡單好看。參考 [purecss falling snow](https://purecss.com/falling-snow/) variant 2 的「`snow-bank` 用 3 個 `radial-gradient` 橢圓疊出靜態雪堆」做法，改成 3 個軟邊 `radial-gradient(ellipse ...)`（55% 實色、80% 全透明的漸層邊緣，不是硬切）。
- 第三版被反饋「糊糊的」——軟邊漸層在小尺寸下看起來像模糊而不是雪。改成同樣 3 個橢圓疊成一排，但漸層的實色/透明兩個 stop 設成同一個百分比（`#fff 70%, transparent 70%`），等於沒有過渡帶、邊緣瞬間切齊，是乾淨的弧形色塊而不是模糊暈開，同時拿掉半透明度直接用純白 `#fff`。

### 5. Landing 角落聖誕樹吉祥物

**風格決策**：你給的三個參考我都看過，比較結果：

| 參考 | 風格 | 跟這個 App 搭不搭 |
|---|---|---|
| [utilitybend scroll-driven tree](https://utilitybend.com/blog/stylish-holidays-creating-a-scroll-driven-christmas-tree-in-css/) | 細線條 SVG stroke-draw，用 `animation-timeline: scroll()` + anchor positioning 綁定頁面捲動 | **不選**。這些是 Chrome 新 CSS 特性，iOS Safari 支援度不足，這個 App 有做 PWA + apple-touch-icon/splash screen，明顯在意 iOS 體驗，用這套風險太高；而且「捲動觸發」跟我們要的「點擊觸發」互動模型本來就對不上，細線條風格也跟 App 現有扁平色塊 icon（`scoreCalc-icon.svg`）不一致 |
| IG reel（ASCII 字元聖誕樹） | 終端機文字藝術 | **不選**。跟運動計分板的視覺語言完全不搭 |
| Shutterstock「cartoon christmas tree animation」 | 扁平卡通、色塊分層、閃爍燈飾 | **選這個方向**。扁平色塊風格跟現有 icon（純色填色、無描邊）一致，純 CSS/SVG keyframe 動畫即可做到，不依賴新潮 CSS API，跨瀏覽器穩定 |

**結論**：採用扁平幾何風格——樹身用幾層堆疊的三角形（純色填色，比照 `scoreCalc-icon.svg` 的實色塊手法），不用描邊、不用漸層紋理。

**互動設計**（改版：星星衝天 → 閃亮雨落下 → 回到樹頂，取代原本的小鳥繞圈構想）：
- 平常：樹身待機，樹上 4–6 個「燈泡」小圓點用 `@keyframes` 做不規則閃爍（每個燈泡 `animation-delay` 隨機錯開，呈現「一閃一閃」而非整排同步閃），尊重 `prefers-reduced-motion`（該設定開啟時燈泡維持恆亮，不閃爍）。
- 點擊樹頂星星，播放三段式序列：
  1. **衝飛**：星星從樹頂沿隨機角度（偏上方，例如以正上方為中心 ±50° 內隨機取值，每次點擊重新抽一次）加速飛向畫面頂端。星星動畫期間切成 `position: fixed`（脫離 `.landing` 的 overflow/定位限制，確保飛得出容器、吃得到整個視窗高度），角度對應的終點 `x`／`y` 用 JS 算出後寫成 inline CSS 變數（`--star-dx` `--star-dy`），keyframe 只讀變數，不用寫死方向。
  2. **撞頂變閃亮雨**：星星「撞到」畫面頂端的瞬間淡出，在該撞擊點附近（水平方向做一點隨機散開）生成一批小閃光粒子，各自從頂端往下墜落到畫面底部消失，每個粒子的下墜時長、些微左右飄移、閃爍（opacity 快速明滅）都錯開，做出「雨絲感」而不是整排同時落下的生硬排列。
  3. **回到樹頂**：所有閃光粒子都落完（或淡出）之後，星星在樹頂原位淡入，恢復待機狀態。
  - 點擊到動畫播完前忽略新的點擊（用 `isAnimating` 旗標擋），避免連點疊加出一堆同時在跑的序列。
  - `prefers-reduced-motion: reduce` 時整段序列簡化成星星原地淡出再淡入，不做飛行／落雨。
  - 整段序列純 CSS keyframe（`transform`/`opacity`），不用 `offset-path`，延續前面「跨瀏覽器穩定優先」的決定。
- 位置：`.landing` 右下角（或視畫面配置挑一個不會跟按鈕重疊的角落），只在 `getActiveFestival() === 'christmas'` 時渲染。
- 落下的閃光粒子跟第 6 點煙火的「色點 + 隨機飛散角度」做法本質類似，兩者可以共用同一個最小粒子動畫 class（例如 `.festive-particle`，只負責 `transform`/`opacity` 的 fade+move），個別元件再各自決定粒子的起點、方向、數量，不用為了共用硬拉一個大型粒子系統抽象。

**實作後的調整**（跟使用者確認過的後續微調，取代上面部分細節）：
- 點擊範圍擴大成整棵樹（含旁邊的薑餅人），不是只點星星才有效；樹本身也放大一點（80×104，原本 64×84）。
- 衝飛／落雨速度放慢：`LAUNCH_DURATION` 550ms→1000ms，單顆閃光粒子下墜時間 1.1–1.7s→2.2–3.2s。
- 閃光粒子改成「大小不一」（4–14px 隨機），且**不做水平飄移**，直接垂直落下（`xOffset` 只決定起始欄位，不再有 `drift`）。
- 終點水平位移 `dx` 原本用 `distance * tan(angle)` 算，大角度＋長距離會把粒子甩出螢幕外（窄螢幕尤其明顯）；改成直接夾在視窗安全範圍內隨機取點（`margin` 兩側各留 32px），確保落雨一定在可視範圍內，且能蓋過標題／按鈕上方。
- 樹旁新增一隻薑餅人（`festive-gingerbread`），點樹時觸發「跑開→跑回來」的 keyframe（`translateX` 來回＋輕微 `rotate`/`translateY` 擺動營造跑步感），跟星星序列同一個點擊觸發、各自獨立計時。
- Landing 底部「安裝到桌面」的 PwaBanner 在節慶期間整個不渲染（避免跟放大後的樹重疊），期間結束後恢復正常顯示。

### 6. 當局比賽結束時的煙火效果

掛在既有的 `matchEnded`（`src/components/ScoreBoard/index.jsx:25,57`，每一局比分一到即為 true，這個 App 本來就是單局計分，不是多局賽制，所以「當局結束」= `matchEnded` 剛好是對的觸發時機點）。

**風格參考比較**：

| 參考 | 內容 | 能不能直接用 |
|---|---|---|
| `codetap.org/project/animated-firework-diwali` | 連結 DNS 解析失敗，網域不存在，無法取得內容 | 待你確認正確連結，目前先不採用 |
| [Envato 2D Fireworks Pack](https://elements.envato.com/2d-fireworks-pack-D8HAU5R) | 手繪卡通風格、線條細緻、星形爆炸，但格式是**付費的 4K ProRes 影片**（含 Alpha 透明通道，27 秒） | **不能直接用**：影片素材檔案大、不是即時互動能控制的粒子，也要額外付費授權。只借用「手繪感、星形爆炸」的風格方向，改用 CSS/SVG 重畫 |
| [Apple "wow"（Remotion 教學）](https://www.remotion.dev/learn/apple-wow) | 白色光點上飄淡出、多層次星星/愛心符號，用 `spring()` 做出放射狀爆開的彈性層次感 | **不能照抄實作**：Remotion 是預先渲染影片用的框架（build 出 mp4），不是給即時網頁互動用的。但「彈簧回彈的爆開節奏」「多層次符號」這兩個設計概念值得借，用 CSS `cubic-bezier` 做出類似彈簧的 overshoot 手感即可，不需要 canvas 也不需要 Remotion |

**結論風格**：扁平色塊＋少量線條細節的星形／圓點粒子（不走寫實光暈、也不走手繪水彩），放射狀分層爆開——內層幾顆較大的星形粒子用帶 overshoot 的 `cubic-bezier` 彈出，外層多顆小圓點用稍快的速度直線飛散消失，做出類似 Apple wow 的層次感，但全部用純 CSS keyframe 達成。這組「星形＋圓點＋彈性曲線」的粒子樣式會跟第 5 點星星的閃亮雨共用。

**實作方式**：
- 偵測 `matchEnded` 從 `false → true` 的那次轉變才觸發（用 `useRef` 記錄前一次的值，避免畫面重新渲染就重放一次）。
- 每次觸發渲染 2–3 組「炸裂」，每組內層 3–5 顆星形＋外層 10 幾顆小圓點，各自帶一個 `--angle` 自訂屬性決定飛散方向，搭配 `translate + opacity` 的 keyframe 做出炸開消散的效果；不引入 canvas 或新套件。
- 動畫播完（約 2 秒）自動卸載該次的煙火節點。
- `prefers-reduced-motion: reduce` 時直接不放煙火（或只做一次淡入淡出的靜態閃光），純視覺彩蛋不應該勉強塞動畫給不想要動態效果的使用者。
- 只在 `getActiveFestival() === 'christmas'` 時啟用。

**實作後的調整**：使用者反饋星形不要、顏色不夠亮。拿掉 `.festive-particle--star`，只留圓點，顏色換成飽和度更高的煙火色（`#FF6B6B` `#FFD93D` `#6BCB77` `#4D96FF` `#FF9ECD` `#FFFFFF`，取代原本偏灰調的 Holly & Pine 主題色），圓點大小改隨機（4–11px），動畫時長從 0.9s 拉長到 1.8s，`onDone` 卸載時間也從 2s 延到 2.8s。

### 7. 抽籤 Modal 節慶裝飾

`src/components/DrawTeams/DrawTeamsModal.jsx:10-15`，容器是 `.settings-overlay` + `.draw-card-wrap` + `.settings-inner.draw-inner`。

三個方案比較：

| 方案 | 效果 | 跟其他視覺元素的關聯 | 風險 |
|---|---|---|---|
| 燈飾滿版邊框 | 整圈 modal 邊緣掛燈串 | 可以直接重用第 5 點聖誕樹的「燈泡閃爍」元件，風格一致 | modal 內容本來就偏緊湊（表單＋翻牌結果），滿版邊框在手機窄螢幕容易跟內容搶視覺、甚至被內容滾動遮住 |
| 藤蔓邊框 | 整圈 modal 邊緣繞藤蔓葉子 | 跟聖誕主題關聯最弱（藤蔓比較像田園/鄉村風，不是聖誕專屬符號），也沒有其他地方在用這個素材 | 需要額外畫有機曲線的葉子 SVG，跟 App 現有「純色塊幾何」風格落差最大，插畫成本也最高 |
| **右上角聖誕帽** | 固定貼一頂聖誕帽在 modal 右上角 | 跟聖誕樹沒有共用元件，但本身符號辨識度很高、夠喜氣 | **最低**：單一靜態（或輕微擺動）小圖層，不佔內容區域，手機窄螢幕也不會跟表單搶位置 |

**建議：右上角聖誕帽**。理由：modal 是使用者要填表單、看抽籤結果的工作區，裝飾應該「存在感夠但不干擾操作」，滿版邊框（燈飾或藤蔓）風險都是會在小螢幕上跟內容打架；單一角落裝飾最安全，且聖誕帽符號本身就很夠力，不需要靠滿版裝飾堆疊喜氣。如果之後想要更張揚，再疊加燈飾邊框（可以共用第 5 點的燈泡動畫 class）。

**實作後的調整**：
- 聖誕帽前兩版（CSS 漸層塑形、`clip-path` 三角錐）都被反饋「怪怪的」。兩個參考 codepen 一直被 Cloudflare 擋（403）抓不到內容，後來使用者直接貼了原始碼，改成**直接照搬** `cvillafraz/pen/JwKQZp` 的 `ball`/`circle`/`body`/`base` 四層疊色寫法（`body` 用 `border-radius: 300% 0% 0%` 做出單側帽尖的弧度，`circle` 是用背景色「挖洞」的經典 trick）。因為這招需要知道「挖洞」那塊實際背景色才能無縫接上，改成 `--notch-color` CSS 變數，依掛載位置傳入（按鈕用 `var(--accent)` 金色、modal 用 `var(--bg-dark)` 深色）。
- 薑餅人同樣兩版自畫的都被反饋「很怪」，使用者直接貼了 `johnnyfekete/pen/ZEpGerj`（pug+scss）的原始碼，改成**直接照搬**：頭部/身體用 `border-radius` 磨圓的方塊、眉毛+眼睛+四段式圓弧拼接的笑臉嘴巴、手腳用 `text-decoration: underline wavy` 的小技巧做出糖霜花紋。移植時注意到一個真的坑：這個 pen 原本用的 `.body`/`.head`/`.eye` 都是「裸」class（沒有命名空間），跟聖誕帽的 `.body`/`.ball` 等 class 名稱撞在一起會互相污染樣式（在本機測試頁面上就真的複現了：薑餅人的身體吃到聖誕帽的紅色背景+怪異 border-radius）。確認過專案既有 `style.css` 沒有這些裸 class 之後，薑餅人統一收斂在 `.gingerbread-man` 底下、聖誕帽統一收斂成 `santa-hat-xxx` 前綴，兩邊都掛在同一棵樹的畫面上也不會互相干擾。

**再一輪調整**：
- 樹太小不可愛、跟薑餅人比例奇怪 → 樹從 80×104 放大到 120×156，薑餅人縮放比例從 0.4 調到 0.25，實際渲染高度比約為 1:3（薑餅人明顯矮一截，樹才是主角）。
- 閃亮雨被反饋「方方的」+ 不夠像下雪：原本的 `rotate(45deg)` 方塊閃光改成純圓形（`border-radius:50%`，拿掉 rotate），水平散開範圍從 ±70px 加大到 ±160px（參考使用者貼的「let it snow」SCSS 效果，雪花要夠分散），拿掉中途的明滅閃爍，改成單純線性下墜＋尾端淡出，更貼近「正上方垂直落下、像下雪一樣散開」的需求。
- 聖誕帽「長在邊框裡面/從右邊凸出來」：原因是 `cvillafraz` pen 原本的 `.hat` 容器（200×144px）比實際畫出來的帽子形狀大一圈（右側、上緣都多出一截空白），直接拿容器做 `scale`/`transform-origin: top right` 定位，等於是在對齊一塊看不見的空白區域，而不是帽子本體。改成量出帽子實際可視範圍（154×128px）做一個「緊貼內容」的定位盒子（`.santa-hat` 本體用負的 left/top 往內縮對齊），`.draw-santa-hat`／`.landing-create-hat` 的 `top`/`right` 現在才真正對應到帽子畫出來的邊界，調成「大部分懸在邊框上方、右緣貼齊卡片／按鈕右邊、不外凸」。

**第三輪調整**：
- 帽子右側仍會露出一點背景色：原始 `.santa-hat-circle`「用背景色挖洞」的 trick 需要精準對到掛載位置的底色，但按鈕/卡片都有邊框、圓角這類細節，純色碰不準就會穿幫。改成半透明黑色 `radial-gradient` 陰影，營造同樣的凹陷層次感但不用猜背景色，不管掛在哪裡都不會露餡；同時拿掉了 `--notch-color` 這個外部傳參，元件介面變簡單。
- 點擊後的「閃亮雨」被反饋還是很奇怪，使用者直接要求砍掉，改成最簡單的版本：星星原地用純 CSS `rotate` 轉 3 秒（`@keyframes festive-star-spin`，線性轉 1080deg＝轉 3 圈），拿掉整套衝飛/落雨的 state machine、fixed 定位、`getBoundingClientRect` 計算、以及一堆現在用不到的 CSS（`festive-star--launch`／`--hidden`／`--reduced`、`festive-sparkle` 系列），元件邏輯大幅變簡單。
- Loading 排球的鈴鐺拿掉，換成使用者提供的鹿角 SVG（原始碼直接照搬，stroke 線條風格跟排球本身的單色調一致），放大到 96×64、疊在球的正上方、顏色沿用排球的金色 `#f9c784`，比鈴鐺顯眼很多。
- 另外補了「背景加一點雪花或亮點」：`FestiveDecor`（`src/components/DrawTeams/FestiveDecor.jsx`）在 `.draw-inner` 背景灑 12 個固定座標的星星/亮點/方塊（大小、透明度不一），解決使用者反饋「modal 太暗、沒節慶感」；同時給 `.theme-christmas .draw-inner` 加一圈很淡的金色 inset 光暈。

**第四輪調整**：
- 聖誕樹最上層（樹尖那層）被反饋融入背景——一查發現原本的 `#1a3a2d` 剛好跟 `--bg-gradient` 中段的停駐色一模一樣，中間層的 `#214D3A` 又跟 `--bg`（Pine）完全同色，樹立在 Landing 頁偏下緣的位置，正好撞上背景漸層對應色階。三層改成更飽和、明顯偏離背景色系的綠（`#4a9b68`／`#3a8456`／`#2d6b47`，樹尖最亮、往下漸深），跟背景不會再撞色。
- 積雪被反饋「糊糊的」，使用者自己把 `radial-gradient` 的漸層 stop 改成同一個百分比（`70% 70%`）做出硬邊，改完後自己發現**計分模式**下雪堆會卡在卡片與 +/- 工具列中間的內部接縫，看起來很突兀（純顯示模式沒有工具列，不受影響）。改成計分模式下 `.score-card::before` 直接 `content: none` 關掉，雪堆移到 `.card-toolbar::after`（工具列下緣，也就是卡片+工具列合體後真正的最底部）；份量跟著等比例縮小，份量太小一開始算錯導致幾乎看不到（視窗/橢圓垂直半徑的比例沒抓對，橢圓中心在 `100%`，但可視窗口離橢圓中心太遠，落在 70% 實色半徑之外），重新按比例校正後才正常顯示、也不會蓋到「+」「−」文字。

---

## 檔案異動清單

1. **`src/utils/festival.js`（新增）** — 匯出 `getActiveFestival(date = new Date())`，回傳 `'christmas' | null`（之後農曆新年會擴充成 `'lunar-newyear'`），日期區間寫死常數。
2. **`src/style.css`** — 新增 `body.theme-christmas { --bg: ...; ... }` 變數覆寫區塊，以及 `.theme-christmas .score-card::before` 積雪樣式。
3. **`src/main.jsx`** — 掛載時呼叫 `getActiveFestival()`，是 `'christmas'` 就幫 `document.body` 加 `theme-christmas` class，並替換 favicon `href`。
4. **`src/components/DrawTeams/drawEngine.js`** — 新增 `BACK_EMOJIS_CHRISTMAS`，`shuffleEmojis`（或對應函式）依 `getActiveFestival()` 選池。
5. **`public/favicon-christmas.svg`（新增素材）** — 分頁 icon 節慶版。
6. **`src/components/FestiveMascot.jsx`（新增）** — 聖誕樹吉祥物，含待機燈泡閃爍 + 點擊星星「衝飛→撞頂變閃亮雨落下→回到樹頂」三段式互動；只在 `getActiveFestival() === 'christmas'` 時由 `Landing.jsx` 掛載。
7. **`src/components/Landing.jsx`** — 掛載 `<FestiveMascot />`（固定在角落，不擋既有按鈕）。
8. **`src/components/Fireworks.jsx`（新增）** — 煙火粒子一次性播放元件，`onBurst` 完後自動卸載。
9. **`src/components/ScoreBoard/index.jsx`** — 新增 `useRef` 追蹤 `matchEnded` 的前一次值，偵測到 `false → true` 且節慶啟用時渲染 `<Fireworks />`。
10. **`src/components/DrawTeams/DrawTeamsModal.jsx`** — 節慶啟用時在 `.draw-card-wrap` 右上角渲染聖誕帽裝飾（小型 SVG/emoji，絕對定位）。
11. **`src/style.css`** — 新增聖誕樹／燈泡閃爍／小鳥飛行路徑／煙火粒子／modal 聖誕帽的對應樣式，皆掛在 `.theme-christmas` 或元件自身 class 下。

---

## 風險與範圍

- 日期區間是寫死常數，之後每年（尤其農曆新年每年日期不同）要記得回來改 `festival.js`。
- `--energy` 從橘紅換成 Cranberry 後，要確認「扣分」等警示語意在畫面上仍然夠醒目（Cranberry 彩度比原本橘紅低一些）。
- 積雪偽元素只加在 `.theme-christmas` 作用域下，節慶結束後 class 不會加上去，等同完全不影響其他時間的樣式，可安全回退。
- 球隊自訂色若选到很淺的顏色（如白色、淺黃），白色雪堆可能對比不足，需要屆時微調雪堆透明度或加一層淺陰影描邊。
- 吉祥物的小鳥飛行路徑、煙火動畫都用純 CSS keyframe（`transform`/`opacity`），不用 `offset-path`／`animation-timeline: scroll()` 這類新潮 API，確保 iOS Safari 也能正常播放。
- 煙火／小鳥動畫一律尊重 `prefers-reduced-motion: reduce`。
- 煙火只掛在 `matchEnded` 的轉變瞬間觸發，須注意離線模式、房間模式（顯示端/計分端分開）是否都會各自正確觸發一次，不要兩端分別疊加出奇怪的疊放效果（計分端操作、顯示端也在看同一個 `score` 狀態，兩端若各自獨立判斷轉變，應該都會各自放一次煙火，這是預期行為，不是 bug）。

---

## 下一步 / 待確認

- 農曆新年（2027/1/30 – 2/14）配色與素材 — 待討論，`festival.js` 架構預留了擴充位置。
- 是否要做 PWA 桌面圖示換季（B 選項）— 目前共識是跳過。
