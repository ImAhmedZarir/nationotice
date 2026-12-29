export default function Loading() {
  return (
    <div aria-busy="true">
      <div className="topbar">
        <div className="wrap topbar-inner">
          <div className="skel" style={{ width: 132, height: 22 }} />
          <div className="skel" style={{ width: 92, height: 32 }} />
        </div>
      </div>

      <div className="masthead">
        <div className="wrap masthead-inner">
          <div className="skel" style={{ width: 220, height: 14 }} />
          <div className="masthead-main-row">
            <div>
              <div className="skel" style={{ width: '70%', height: 38, marginBottom: 10 }} />
              <div className="skel" style={{ width: '90%', height: 18 }} />
            </div>
            <div className="skel" style={{ width: '100%', height: 48 }} />
          </div>
        </div>
      </div>

      <main className="wrap page-main">
        <div className="hero-split">
          <div className="lead-card">
            <div className="skel lead-media" />
            <div className="lead-body">
              <div className="skel" style={{ width: 90, height: 14 }} />
              <div className="skel" style={{ width: '88%', height: 28 }} />
              <div className="skel" style={{ width: '60%', height: 16 }} />
              <div className="skel" style={{ width: '100%', height: 16, marginTop: 12 }} />
            </div>
          </div>

          <div className="notice-board">
            <div className="skel" style={{ width: 150, height: 22, marginBottom: 18 }} />
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} style={{ padding: '14px 0', borderBottom: '1px solid #dedad0' }}>
                <div className="skel" style={{ width: '92%', height: 18, marginBottom: 8 }} />
                <div className="skel" style={{ width: '55%', height: 13 }} />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
