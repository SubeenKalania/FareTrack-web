function Background() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute -top-40 -left-40 w-225 h-105 bg-[radial-gradient(closest-side,rgba(30,240,220,0.08),transparent)] animate-driftA motion-reduce:animate-none" />
      <div className="absolute -top-20 -right-40 w-190 h-95 bg-[radial-gradient(closest-side,rgba(242,196,109,0.07),transparent)] animate-driftB motion-reduce:animate-none" />
    </div>
  );
}

export default Background;