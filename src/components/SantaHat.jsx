// 聖誕帽，直接參考 codepen（cvillafraz/pen/JwKQZp）的 ball/circle/body/base 四層疊色做法。
// .santa-hat-circle 原始做法是用背景色「挖洞」，但這招需要精準對到掛載位置的底色，
// 遇到卡片邊框／圓角之類的細節就會露出色塊接縫，改成半透明陰影做出同樣的凹陷層次感，
// 不管掛在什麼背景上都不會穿幫。
const SantaHat = ({ className = '' }) => (
  <div className={`santa-hat-slot ${className}`.trim()} aria-hidden="true">
    <div className="santa-hat">
      <div className="santa-hat-ball" />
      <div className="santa-hat-circle" />
      <div className="santa-hat-body" />
      <div className="santa-hat-base" />
    </div>
  </div>
)

export default SantaHat
