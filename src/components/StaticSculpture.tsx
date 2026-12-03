/** Monochrome CSS composition used when 3D is unavailable or not wanted. */
export function StaticSculpture() {
  return (
    <div className="sculpture" aria-hidden="true">
      <div className="sculpture__frame" />
      <div className="sculpture__inner" />
      <div className="sculpture__core" />
    </div>
  )
}
