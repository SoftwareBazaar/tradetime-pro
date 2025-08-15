import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    TradingView: any;
  }
}

interface Props {
  symbol: string;
  studies?: string[];
  interval?: string;
  theme?: 'light' | 'dark';
}

const TradingViewWidget: React.FC<Props> = ({ symbol, studies = [], interval = '60', theme = 'dark' }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/tv.js';
    script.async = true;
    script.onload = () => {
      if (!window.TradingView) return;
      new window.TradingView.widget({
        symbol,
        interval,
        container_id: containerRef.current!.id,
        library_path: '/tradingview/',
        autosize: true,
        theme,
        hide_legend: false,
        studies,
      });
    };
    document.body.appendChild(script);
    return () => {
      try { document.body.removeChild(script); } catch {}
    };
  }, [symbol, studies, interval, theme]);

  return <div id="tv_container" ref={containerRef} className="w-full h-[520px]" />;
};

export default TradingViewWidget;


