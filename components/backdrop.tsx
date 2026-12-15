import CursorGlow from "./ui/cursor-glow";

/** Fixed, decorative background: slow aurora light, film grain and a cursor glow. */
export default function Backdrop() {
  return (
    <>
      <div aria-hidden className="site-backdrop">
        <div className="aurora-blob aurora-blob--1" />
        <div className="aurora-blob aurora-blob--2" />
        <div className="aurora-blob aurora-blob--3" />
        <div className="backdrop-noise" />
      </div>
      <CursorGlow />
    </>
  );
}
