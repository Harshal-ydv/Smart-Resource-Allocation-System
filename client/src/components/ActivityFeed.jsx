import { useEffect, useRef } from 'react';

export default function ActivityFeed({ items }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
  }, [items]);

  return (
    <div ref={ref} className="bg-bgCard border border-white/10 rounded-lg p-3 h-52 overflow-y-auto">
      <h4 className="font-semibold mb-2">Activity Feed</h4>
      <div className="space-y-2 text-xs">
        {items.slice(0, 10).map((item, i) => <p key={`${item.ts}-${i}`} className="text-textMuted">{item.text}</p>)}
      </div>
    </div>
  );
}
