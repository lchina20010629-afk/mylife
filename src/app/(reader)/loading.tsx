export default function Loading() {
  return (
    <div className="skeleton" aria-hidden="true">
      <i style={{ width: 96 }} />
      <i className="lg" />
      <i className="card" />
      <i className="card" style={{ height: 96 }} />
    </div>
  );
}
