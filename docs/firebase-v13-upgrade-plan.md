# Firebase SDK 大版本升級計劃（12 → 13）

## 背景

`npm audit` 在 `firebase@12.19.0` 上回報 4 項 high severity（`firebase` / `@firebase/firestore` / `@firebase/firestore-compat` / `@grpc/grpc-js`），修法需要升級到 `firebase@13.5.1`（major bump，`npm audit fix` 預設不會自動做）。

### 目前實際曝險評估

檢查過 `dist/` build 產物：
- 這些漏洞都在 `@firebase/firestore` 與其依賴的 `@grpc/grpc-js`，但本專案只用 `firebase/database`（Realtime Database）和 `firebase/analytics`，從未 import firestore
- build 產物裡沒有 firestore/grpc 的實際邏輯，只剩 SDK 內部註冊用的套件名稱字串常數，Vite 已經 tree-shake 掉其餘程式碼
- 結論：**目前對外網站幾乎沒有實際攻擊面**，這次升級是為了清掉 audit 報告、跟上官方修法，不是緊急資安事件

## 升級前調查（firebase-js-sdk v13.0.0 release notes）

- v13.0.0 列出的 breaking changes**全部集中在 `@firebase/ai`（Vertex AI / Gemini）模組**，本專案完全沒用到
- `firebase/database`、`firebase/analytics` 兩個模組在官方 release notes 裡**沒有列出任何 breaking change**
- 環境需求變動：Node.js 最低需求提高到 18+（本機 Node v20.19.6，符合）；移除 ES5 bundle，最低支援 ES2017（Vite 8 + React 19 本來就以現代瀏覽器為目標，應已滿足）

依官方文件判斷，這次升級對本專案實際用到的功能風險偏低，但仍需實測確認（SDK 內部實作細節不保證跟文件完全一致）。

## 執行步驟

1. `package.json` 的 `firebase` 版本改成 `^13.5.1`
2. `npm install`，確認 lockfile 更新
3. `npm audit` 確認 4 項 high severity 已清除
4. `npm run build`，比照這次做法再次檢查 `dist/assets/*.js` 裡沒有多拉進 firestore/grpc 的實際程式碼（體積沒有明顯增加）
5. 跑過下方回歸測試清單全部通過後，先部署到非正式網域（preview / 非 `volleyscore.ctheworldx.com`）觀察，確認無誤再合併到會部署正式站的分支

## 回歸測試清單

- [ ] 建立房間 → 另一裝置／分頁輸入房間碼加入，雙端比分即時同步
- [ ] 計分操作（加減分、重設、紀錄局數）雙端畫面一致
- [ ] 斷網時顯示斷線提示、恢復連線後資料正確同步（不遺漏、不重複）
- [ ] 對方裝置離線時顯示警告提示
- [ ] 抽籤分隊建立/刪除群組、開始抽籤流程正常
- [ ] PWA 安裝／更新流程不受影響（`vite-plugin-pwa` 的 workbox runtime caching 規則對 Firebase 網域的設定仍然有效）
- [ ] 正式網域（`volleyscore.ctheworldx.com`）下 Firebase Analytics 事件仍正常送出；非正式網域（本機、preview）仍不觸發

## 回退方案

若回歸測試發現問題，`package.json` 的 `firebase` 版本退回 `^12.19.0`、還原 lockfile 即可，Realtime Database 的資料結構未變，不需要資料遷移。

## 狀態

- [ ] 尚未開始
