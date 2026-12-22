// 節慶背景裝飾：星星/亮點/小方塊散落點綴，純視覺，不影響互動
// items 由呼叫端提供座位配置，className 決定掛在哪個容器（抽籤 modal／Landing 背景）
const FestiveDecor = ({ items, className }) => (
  <div className={className} aria-hidden="true">
    {items.map((item, i) => (
      <span
        key={i}
        className={`festive-decor-item festive-decor-item--${item.type}`}
        style={{
          top: item.top,
          left: item.left,
          width: item.size,
          height: item.size,
          opacity: item.opacity,
          transform: item.rotate !== undefined ? `rotate(${item.rotate}deg)` : undefined,
        }}
      />
    ))}
  </div>
)

export default FestiveDecor
