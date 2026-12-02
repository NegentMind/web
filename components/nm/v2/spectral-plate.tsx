/**
 * Spectral plate — the spectrum drawn as an instrument, not as a wash.
 *
 * Three concentric rings on one conic ramp (`--nm2-spectrum-conic`), a
 * silver tick bezel and the registration core. It is the same system the
 * hero mounts and the invitation card reuses, so the polychromatic material
 * has one grammar across surfaces instead of one gradient per section.
 *
 * Decorative by contract: the parent owns placement and opacity, this owns
 * the geometry. Rotation and pointer drift are CSS/host concerns and die
 * under the global reduced-motion contract.
 */
export function SpectralPlate({ className = "" }: { className?: string }) {
  return (
    <div
      className={["nm2-spectral", className].filter(Boolean).join(" ")}
      aria-hidden="true"
    >
      <span className="nm2-spectral__ring nm2-spectral__ring--outer" />
      <span className="nm2-spectral__ring nm2-spectral__ring--mid" />
      <span className="nm2-spectral__ring nm2-spectral__ring--inner" />
      <span className="nm2-spectral__ticks" />
      <span className="nm2-spectral__core" />
    </div>
  );
}
