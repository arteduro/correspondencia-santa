interface Copo {
  id: number;
  left: string;
  size: string;
  duration: string;
  delay: string;
  opacity: number;
  soloDesktop?: boolean;
}

const COPOS: Copo[] = [
  { id: 1, left: "6%", size: "6px", duration: "13s", delay: "-2s", opacity: 0.55 },
  { id: 2, left: "14%", size: "4px", duration: "16s", delay: "-7s", opacity: 0.4, soloDesktop: true },
  { id: 3, left: "22%", size: "7px", duration: "14s", delay: "-4s", opacity: 0.5 },
  { id: 4, left: "31%", size: "5px", duration: "18s", delay: "-11s", opacity: 0.45, soloDesktop: true },
  { id: 5, left: "40%", size: "6px", duration: "15s", delay: "-1s", opacity: 0.5 },
  { id: 6, left: "49%", size: "4px", duration: "19s", delay: "-9s", opacity: 0.38, soloDesktop: true },
  { id: 7, left: "58%", size: "7px", duration: "13.5s", delay: "-5s", opacity: 0.52 },
  { id: 8, left: "66%", size: "5px", duration: "17s", delay: "-12s", opacity: 0.42, soloDesktop: true },
  { id: 9, left: "75%", size: "6px", duration: "14.5s", delay: "-3s", opacity: 0.5 },
  { id: 10, left: "83%", size: "4px", duration: "18.5s", delay: "-8s", opacity: 0.4, soloDesktop: true },
  { id: 11, left: "91%", size: "7px", duration: "15.5s", delay: "-6s", opacity: 0.55 },
  { id: 12, left: "96%", size: "5px", duration: "16.5s", delay: "-10s", opacity: 0.42, soloDesktop: true },
];

export default function NieveFondo() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {COPOS.map((copo) => (
        <span
          key={copo.id}
          className={`snowflake ${copo.soloDesktop ? "hidden sm:block" : ""}`}
          style={{
            left: copo.left,
            width: copo.size,
            height: copo.size,
            opacity: copo.opacity,
            animationDuration: copo.duration,
            animationDelay: copo.delay,
          }}
        />
      ))}
    </div>
  );
}
